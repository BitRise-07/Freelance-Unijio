import { Resend } from "resend";
import { Enquiry, WebsiteSettings } from "./models.js";
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const serviceLabel = {
  college: "College counselling",
  education_loan: "Education loan assistance",
  hostel_pg: "Hostel & PG assistance",
  room_rental: "Room rental assistance",
  general: "General enquiry",
};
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
        .select("businessEmail businessPhone")
        .lean()) || {};
    const officialEmail = settings.businessEmail || process.env.BUSINESS_EMAIL;
    const officialContact = [officialEmail, settings.businessPhone]
      .filter(Boolean)
      .map(escapeHtml)
      .join(" · ");
    for (const enquiry of enquiries) {
      const details = enquiry.details || {};
      if (
        enquiry.emailNotifications?.student?.status !== "sent" &&
        (enquiry.emailNotifications?.student?.attempts || 0) < retryLimit
      ) {
        try {
          const submittedAt = new Date(enquiry.createdAt || now).toLocaleString(
            "en-IN",
            { timeZone: "Asia/Kolkata" },
          );
          const contact = officialContact
            ? `<p>Questions? Contact Unijio at ${officialContact}.</p>`
            : "";
          const response = await resend.emails.send({
            from: process.env.SENDER_EMAIL,
            to: enquiry.email,
            subject: "We have received your Unijio enquiry!",
            html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#142344"><h1 style="color:#082b70">Thank you, ${escapeHtml(enquiry.studentName)}</h1><p>We received your ${escapeHtml(serviceLabel[enquiry.serviceType] || enquiry.serviceType)} enquiry.</p><p><b>Enquiry ID:</b> ${escapeHtml(enquiry.enquiryId)}</p><p><b>Submitted:</b> ${escapeHtml(submittedAt)}</p><p>A counsellor will review your request and follow up using your preferred contact method.</p>${contact}<p>Dream. Learn. Grow.<br/>Unijio</p></div>`,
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
          const requirements = Object.entries(details)
            .filter(
              ([key]) =>
                ![
                  "fullName",
                  "email",
                  "contactNumber",
                  "whatsappNumber",
                  "sameWhatsapp",
                ].includes(key),
            )
            .map(
              ([key, value]) =>
                `<li><b>${escapeHtml(key.replace(/([A-Z])/g, " $1"))}:</b> ${escapeHtml(value)}</li>`,
            )
            .join("");
          const response = await resend.emails.send({
            from: process.env.SENDER_EMAIL,
            to: process.env.BUSINESS_EMAIL,
            subject: `New Student Enquiry — ${enquiry.enquiryId}`,
            html: `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#142344"><h2 style="color:#082b70">New student enquiry</h2><p><b>ID:</b> ${escapeHtml(enquiry.enquiryId)}</p><p><b>Student:</b> ${escapeHtml(enquiry.studentName)}</p><p><b>Email:</b> ${escapeHtml(enquiry.email)}</p><p><b>Contact:</b> ${escapeHtml(enquiry.contactNumber)} | WhatsApp: ${escapeHtml(enquiry.whatsappNumber)}</p><p><b>Service:</b> ${escapeHtml(serviceLabel[enquiry.serviceType] || enquiry.serviceType)}</p><ul>${requirements}</ul><p>${escapeHtml(details.message || "")}</p><a href="${escapeHtml(process.env.PUBLIC_URL || "")}/admin">Open staff dashboard</a></div>`,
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
          const response = await resend.emails.send({
            from: process.env.SENDER_EMAIL,
            to: event.recipientEmail,
            subject: event.subject,
            html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#142344"><h2 style="color:#082b70">${escapeHtml(event.subject)}</h2><p>Hello ${escapeHtml(event.recipientName || "")},</p><p>${escapeHtml(event.message)}</p><p>Dream. Learn. Grow.<br/>Unijio</p></div>`,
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
