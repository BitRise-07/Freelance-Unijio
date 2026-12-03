import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import PageHero from "../../components/common/PageHero.jsx";
import { usePublicSettings } from "../../hooks/usePublicSettings.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

export default function ContactPage() {
  const settings = usePublicSettings();
  const { openEnquiry } = useEnquiryModal();
  const hasContact =
    settings.businessEmail ||
    settings.businessPhone ||
    settings.address ||
    settings.whatsappNumber;
  const whatsappLink = settings.whatsappNumber
    ? "https://wa.me/" + String(settings.whatsappNumber).replace(/\D/g, "")
    : "";

  return (
    <>
      <PageHero
        eyebrow="Contact Unijio"
        title="Start with a question."
        text="Tell us what you’re planning. Choose how you’d like the team to follow up."
      />
      <section className="section section--contact-details">
        <div className="container contact-layout">
          <div className="contact-info-panel">
            <p className="eyebrow">Get in touch</p>
            <h2>Reach the Unijio team.</h2>
            <p>
              Send a message about counselling, admissions or student
              accommodation. The team will follow up using your preferred
              contact method.
            </p>
            <div className="contact-card contact-card--details">
              <strong>{settings.businessName || "Unijio"}</strong>
              {settings.businessEmail && (
                <a href={"mailto:" + settings.businessEmail}>
                  <Mail size={16} />
                  {settings.businessEmail}
                </a>
              )}
              {settings.businessPhone && (
                <a href={"tel:" + settings.businessPhone}>
                  <Phone size={16} />
                  {settings.businessPhone}
                </a>
              )}
              {settings.address && (
                <p>
                  <MapPin size={16} />
                  {settings.address}
                </p>
              )}
              {whatsappLink && (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="button button--outline"
                >
                  <MessageCircle size={16} /> Message on WhatsApp
                  <ArrowUpRight size={14} />
                </a>
              )}
              {!hasContact && (
                <p className="contact-card__note">
                  Verified contact details will appear here once configured.
                </p>
              )}
            </div>
          </div>
          <div className="contact-card contact-card--message">
            <div className="contact-card__message-heading">
              <Send size={23} />
              <div>
                <strong>Send us a message</strong>
                <p>Share your question and the team will get back to you.</p>
              </div>
            </div>
            <button
              type="button"
              className="button button--primary"
              onClick={() => openEnquiry({ serviceType: "general" })}
            >
              Open enquiry form <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </section>
      <section className="contact-footnote">
        <div className="container">
          <span>Already know what you need?</span>
          <button
            type="button"
            onClick={() => openEnquiry({ serviceType: "college" })}
          >
            Explore the counselling services <ArrowUpRight size={14} />
          </button>
        </div>
      </section>
    </>
  );
}
