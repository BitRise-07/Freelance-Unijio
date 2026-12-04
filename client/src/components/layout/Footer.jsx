import { ArrowUpRight, GraduationCap, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { services } from "../../data/services.js";
import { usePublicSettings } from "../../hooks/usePublicSettings.js";

export default function Footer() {
  const settings = usePublicSettings();
  const whatsappLink = settings.whatsappNumber
    ? `https://wa.me/${String(settings.whatsappNumber).replace(/\D/g, "")}`
    : "";

  return (
    <footer className="site-footer">
      <div className="container site-footer__main">
        <div className="site-footer__brand">
          <Link to="/" className="brand brand--footer">
            <span className="brand__mark">
              <GraduationCap size={21} />
            </span>
            <span className="brand__word">
              unijio<small>Dream. Learn. Grow.</small>
            </span>
          </Link>
          <p>Education planning and student accommodation support.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <div className="site-footer__links">
            <Link to="/about">About Unijio</Link>
            <Link to="/colleges">Colleges</Link>
            <Link to="/faqs">FAQs</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <h2>Support services</h2>
          <div className="site-footer__links">
            {services.map((service) => (
              <Link key={service.id} to={service.to}>
                {service.title}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2>Contact</h2>
          <p className="site-footer__business">
            {settings.businessName || "Unijio"}
          </p>
          {settings.businessEmail && (
            <a
              href={`mailto:${settings.businessEmail}`}
              className="site-footer__contact"
            >
              {settings.businessEmail}
            </a>
          )}
          {settings.businessPhone && (
            <a
              href={`tel:${settings.businessPhone}`}
              className="site-footer__contact"
            >
              {settings.businessPhone}
            </a>
          )}
          {settings.address && (
            <p className="site-footer__address">{settings.address}</p>
          )}
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="site-footer__whatsapp"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          )}
          {Object.entries(settings.socialLinks || {}).length > 0 && (
            <nav className="site-footer__socials" aria-label="Social media">
              {Object.entries(settings.socialLinks).map(([name, href]) => (
                <a key={name} href={href} target="_blank" rel="noreferrer">
                  {name.replace(/([A-Z])/g, " $1")}
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>
      <div className="site-footer__bottom">
        <div className="container">
          <span>
            © {new Date().getFullYear()} {settings.businessName || "Unijio"}
          </span>
          <div className="site-footer__legal">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/admin">
              Staff sign in <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
