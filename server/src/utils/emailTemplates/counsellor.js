import {
  actionButton,
  detailTable,
  enquiryDetails,
  escapeHtml,
  heading,
  htmlContactDetails,
  infoPanel,
  paragraph,
  plainContactDetails,
  renderEmailLayout,
  resolveDashboardUrl,
  sectionTitle,
  serviceLabel,
  textDetails,
} from "./shared.js";

export function renderCounsellorEnquiryEmail({
  enquiry,
  recipientName,
  subject,
  message,
  businessName,
  contactEmail,
  contactPhone,
  publicUrl,
  kind = "assignment",
}) {
  const isNewEnquiry = kind === "new_enquiry";
  const isFollowUp = kind === "follow_up";
  const eyebrow = isNewEnquiry
    ? "New enquiry"
    : isFollowUp
      ? "Follow-up reminder"
      : "New assignment";
  const title = isNewEnquiry
    ? "A student enquiry is ready for review"
    : isFollowUp
      ? "A student follow-up is due"
      : "An enquiry has been assigned to you";
  const intro =
    message ||
    (isNewEnquiry
      ? "A new student enquiry was submitted and is ready for your review."
      : isFollowUp
        ? "A scheduled follow-up is due. Review the enquiry and contact the student."
        : "A new student enquiry has been assigned to you. Review the request and follow up with the student.");
  const details = enquiryDetails(enquiry.details || {});
  const dashboardUrl = resolveDashboardUrl(publicUrl);
  const emailSubject =
    subject || `Unijio ${isFollowUp ? "follow-up due" : "enquiry assigned"} · ${enquiry.enquiryId}`;
  const html = renderEmailLayout({
    businessName,
    contactEmail,
    contactPhone,
    preheader: `${serviceLabel(enquiry.serviceType)} · ${enquiry.enquiryId}`,
    content: `
      ${heading(eyebrow, title, `Hello, ${recipientName || "Counsellor"}. ${intro}`)}
      ${infoPanel("Enquiry reference", enquiry.enquiryId)}
      ${sectionTitle("Student contact")}
      ${htmlContactDetails(enquiry)}
      <p style="margin:13px 0 0;color:#586d8d;font-size:14px;line-height:1.6;"><strong style="color:#112b58;">Service:</strong> ${escapeHtml(serviceLabel(enquiry.serviceType))}</p>
      ${sectionTitle("Enquiry details")}
      ${detailTable(details)}
      ${enquiry.details?.message ? `${sectionTitle("Student message")}${paragraph(enquiry.details.message)}` : ""}
      ${actionButton("Open staff dashboard", dashboardUrl)}`,
  });
  const text = [
    `Hello, ${recipientName || "Counsellor"}.`,
    intro,
    `Enquiry reference: ${enquiry.enquiryId}`,
    `Service: ${serviceLabel(enquiry.serviceType)}`,
    "",
    "Student contact:",
    plainContactDetails(enquiry),
    "",
    "Enquiry details:",
    textDetails(details),
    enquiry.details?.message ? `\nStudent message:\n${enquiry.details.message}` : "",
    dashboardUrl ? `\nOpen staff dashboard: ${dashboardUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  return { subject: emailSubject, html, text };
}
