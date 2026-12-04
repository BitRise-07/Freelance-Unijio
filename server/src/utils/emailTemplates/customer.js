import {
  escapeHtml,
  heading,
  infoPanel,
  paragraph,
  renderEmailLayout,
  serviceLabel,
} from "./shared.js";

export function renderCustomerConfirmationEmail({
  enquiry,
  submittedAt,
  businessName,
  contactEmail,
  contactPhone,
}) {
  const subject = "We have received your Unijio enquiry";
  const html = renderEmailLayout({
    businessName,
    contactEmail,
    contactPhone,
    preheader: `Your ${serviceLabel(enquiry.serviceType)} enquiry is in our care.`,
    content: `
      ${heading(
        "Enquiry received",
        `Thank you, ${enquiry.studentName}`,
        "We’ve received your request and a counsellor will review the details shortly.",
      )}
      ${infoPanel("Enquiry reference", enquiry.enquiryId)}
      <p style="margin:0;color:#586d8d;font-size:14px;line-height:1.7;"><strong style="color:#112b58;">Service:</strong> ${escapeHtml(serviceLabel(enquiry.serviceType))}</p>
      ${submittedAt ? `<p style="margin:7px 0 0;color:#586d8d;font-size:14px;line-height:1.7;"><strong style="color:#112b58;">Submitted:</strong> ${escapeHtml(submittedAt)}</p>` : ""}
      ${paragraph("We’ll follow up using your preferred contact method. Please keep your enquiry reference handy if you contact our team.")}`,
  });
  const text = [
    `Thank you, ${enquiry.studentName}.`,
    "We’ve received your request and a counsellor will review the details shortly.",
    `Service: ${serviceLabel(enquiry.serviceType)}`,
    `Enquiry reference: ${enquiry.enquiryId}`,
    submittedAt ? `Submitted: ${submittedAt}` : "",
    "We’ll follow up using your preferred contact method.",
  ]
    .filter(Boolean)
    .join("\n\n");
  return { subject, html, text };
}

export function renderCustomerStatusUpdateEmail({
  enquiry,
  recipientName,
  subject,
  message,
  businessName,
  contactEmail,
  contactPhone,
}) {
  const emailSubject = subject || "Your Unijio enquiry status was updated";
  const html = renderEmailLayout({
    businessName,
    contactEmail,
    contactPhone,
    preheader: `There’s an update on enquiry ${enquiry.enquiryId}.`,
    content: `
      ${heading(
        "Enquiry update",
        `Hello, ${recipientName || enquiry.studentName}`,
        "Our team has updated your enquiry.",
      )}
      ${infoPanel("Enquiry reference", enquiry.enquiryId)}
      ${paragraph(message || "A counsellor will follow up if needed.")}`,
  });
  const text = [
    `Hello, ${recipientName || enquiry.studentName}.`,
    `There’s an update on enquiry ${enquiry.enquiryId}.`,
    message || "A counsellor will follow up if needed.",
  ].join("\n\n");
  return { subject: emailSubject, html, text };
}
