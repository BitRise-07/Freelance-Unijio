import { Resend } from "resend";
import { Enquiry, WebsiteSettings } from "./models.js";
import {
  renderCounsellorEnquiryEmail,
  renderCustomerConfirmationEmail,
  renderCustomerStatusUpdateEmail,
} from "./utils/emailTemplates/index.js";
const retryLimit = 5;
let isSending = false;
async function queueDueFollowUps(now) {
  const due = await Enquiry.find({
    followUpAt: { $type: "date", $lte: now },
    followUpReminderQueuedAt: null,
    assignedTo: { $ne: null },
  })
    .populate("assignedTo", "name email isActive")
    .sort({ followUpAt: 1 })
    .limit(20);
  for (const enquiry of due) {
    const counsellor = enquiry.assignedTo;
    if (!counsellor?.email || !counsellor.isActive) continue;
    const scheduledAt = new Date(enquiry.followUpAt).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });
    await Enquiry.updateOne(
      {
        _id: enquiry._id,
        followUpAt: { $type: "date", $lte: now },
        followUpReminderQueuedAt: null,
      },
      {
        $set: { followUpReminderQueuedAt: now },
        $push: {
          "emailNotifications.events": {
            type: "follow_up",
            recipientEmail: counsellor.email,
            recipientName: counsellor.name,
            subject: `Follow-up due — ${enquiry.enquiryId}`,
            message: `A follow-up is due for ${enquiry.studentName}'s enquiry ${enquiry.enquiryId}. The reminder was scheduled for ${scheduledAt}. Sign in to the staff dashboard to review the enquiry.`,
          },
        },
      },
    );
  }
}
export async function processPendingEmails() {
  if (isSending || !process.env.RESEND_API_KEY || !process.env.SENDER_EMAIL)
    return;
  isSending = true;
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const now = new Date();
    await queueDueFollowUps(now);
    const statuses = { $in: ["pending", "failed"] };
    const staffStatuses = process.env.BUSINESS_EMAIL
      ? { $in: ["pending", "failed", "disabled"] }
      : statuses;
    const enquiries = await Enquiry.find({
      $or: [
        {
          "emailNotifications.student.status": statuses,
          "emailNotifications.student.attempts": { $lt: retryLimit },
        },
        {
          "emailNotifications.staff.status": staffStatuses,
          "emailNotifications.staff.attempts": { $lt: retryLimit },
        },
        {
          "emailNotifications.events": {
            $elemMatch: { status: statuses, attempts: { $lt: retryLimit } },
          },
        },
      ],
    })
      .sort({ createdAt: 1 })
      .limit(20);
    const settings =
      (await WebsiteSettings.findOne()
        .select("businessName businessEmail businessPhone")
        .lean()) || {};
    const businessName = settings.businessName || "Unijio";
    const contactEmail = settings.businessEmail || process.env.BUSINESS_EMAIL;
    const emailBrand = { businessName, contactEmail, contactPhone: settings.businessPhone };
    for (const enquiry of enquiries) {
      const details = enquiry.details || {};
      if (
        enquiry.email &&
        ["pending", "failed"].includes(enquiry.emailNotifications?.student?.status) &&
        (enquiry.emailNotifications?.student?.attempts || 0) < retryLimit
      ) {
        try {
          const submittedAt = new Date(enquiry.createdAt || now).toLocaleString(
            "en-IN",
            { timeZone: "Asia/Kolkata" },
          );
          const email = renderCustomerConfirmationEmail({
            enquiry,
            submittedAt,
            ...emailBrand,
          });
          const response = await resend.emails.send({
            from: process.env.SENDER_EMAIL,
            to: enquiry.email,
            ...email,
          });
          if (response.error) throw new Error(response.error.message);
          await Enquiry.updateOne(
            { _id: enquiry._id },
            {
              $set: {
                "emailNotifications.student.status": "sent",
                "emailNotifications.student.deliveredAt": new Date(),
                "emailNotifications.student.lastError": "",
              },
            },
          );
        } catch (error) {
          await Enquiry.updateOne(
            { _id: enquiry._id },
            {
              $set: {
                "emailNotifications.student.status": "failed",
                "emailNotifications.student.lastError": String(
                  error.message || error,
                ),
              },
              $inc: { "emailNotifications.student.attempts": 1 },
            },
          );
        }
      }
      if (
        process.env.BUSINESS_EMAIL &&
        enquiry.emailNotifications?.staff?.status !== "sent" &&
        (enquiry.emailNotifications?.staff?.attempts || 0) < retryLimit
      ) {
        try {
          const email = renderCounsellorEnquiryEmail({
            enquiry,
            recipientName: `${businessName} team`,
            subject: `New student enquiry · ${enquiry.enquiryId}`,
            businessName,
            contactEmail,
            contactPhone: settings.businessPhone,
            publicUrl: process.env.PUBLIC_URL,
            kind: "new_enquiry",
          });
          const response = await resend.emails.send({
            from: process.env.SENDER_EMAIL,
            to: process.env.BUSINESS_EMAIL,
            ...email,
          });
          if (response.error) throw new Error(response.error.message);
          await Enquiry.updateOne(
            { _id: enquiry._id },
            {
              $set: {
                "emailNotifications.staff.status": "sent",
                "emailNotifications.staff.deliveredAt": new Date(),
                "emailNotifications.staff.lastError": "",
              },
            },
          );
        } catch (error) {
          await Enquiry.updateOne(
            { _id: enquiry._id },
            {
              $set: {
                "emailNotifications.staff.status": "failed",
                "emailNotifications.staff.lastError": String(
                  error.message || error,
                ),
              },
              $inc: { "emailNotifications.staff.attempts": 1 },
            },
          );
        }
      } else if (
        !process.env.BUSINESS_EMAIL &&
        enquiry.emailNotifications?.staff?.status !== "sent"
      ) {
        await Enquiry.updateOne(
          { _id: enquiry._id },
          { $set: { "emailNotifications.staff.status": "disabled" } },
        );
      }
      for (const event of enquiry.emailNotifications?.events || []) {
        if (
          !["pending", "failed"].includes(event.status) ||
          (event.attempts || 0) >= retryLimit
        )
          continue;
        try {
          const email =
            event.type === "status_update"
              ? renderCustomerStatusUpdateEmail({
                  enquiry,
                  recipientName: event.recipientName,
                  subject: event.subject,
                  message: event.message,
                  ...emailBrand,
                })
              : renderCounsellorEnquiryEmail({
                  enquiry,
                  recipientName: event.recipientName,
                  subject: event.subject,
                  message: event.message,
                  ...emailBrand,
                  publicUrl: process.env.PUBLIC_URL,
                  kind: event.type,
                });
          const response = await resend.emails.send({
            from: process.env.SENDER_EMAIL,
            to: event.recipientEmail,
            ...email,
          });
          if (response.error) throw new Error(response.error.message);
          await Enquiry.updateOne(
            { _id: enquiry._id, "emailNotifications.events._id": event._id },
            {
              $set: {
                "emailNotifications.events.$.status": "sent",
                "emailNotifications.events.$.deliveredAt": new Date(),
                "emailNotifications.events.$.lastError": "",
              },
            },
          );
          if (event.type === "follow_up")
            await Enquiry.updateOne(
              { _id: enquiry._id },
              { $set: { followUpReminderSentAt: new Date() } },
            );
        } catch (error) {
          await Enquiry.updateOne(
            { _id: enquiry._id, "emailNotifications.events._id": event._id },
            {
              $set: {
                "emailNotifications.events.$.status": "failed",
                "emailNotifications.events.$.lastError": String(
                  error.message || error,
                ),
              },
              $inc: { "emailNotifications.events.$.attempts": 1 },
            },
          );
        }
      }
    }
  } finally {
    isSending = false;
  }
}

export function schedulePendingEmails() {
  void processPendingEmails().catch((error) => {
    console.error("Email notification processing failed.", error);
  });
}
