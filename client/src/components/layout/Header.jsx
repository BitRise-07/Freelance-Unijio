import { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  GraduationCap,
  Menu,
  X,
} from "lucide-react";
import { services } from "../../data/services.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

const navClass = ({ isActive }) =>
  "nav-link" + (isActive ? " is-active" : "");
const primaryLinks = [
  ["Home", "/"],
  ["About", "/about"],
  ["Courses", "/#courses"],
  ["Colleges", "/colleges"],
  ["FAQs", "/faqs"],
  ["Contact", "/contact"],
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const servicesMenuRef = useRef(null);
  const { openEnquiry } = useEnquiryModal();
  const closeMenu = () => setMobileOpen(false);
  const startServiceEnquiry = (serviceType) => {
    if (servicesMenuRef.current) servicesMenuRef.current.open = false;
    closeMenu();
    openEnquiry({ serviceType });
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link
          to="/"
          className="brand"
          aria-label="Unijio home"
          onClick={closeMenu}
        >
          <span className="brand__mark">
            <GraduationCap size={21} strokeWidth={1.8} />
          </span>
          <span className="brand__word">
            unijio<small>Dream. Learn. Grow.</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
          <a className="nav-link" href="/#courses">
            Courses
          </a>
          <details className="nav-dropdown" ref={servicesMenuRef}>
            <summary>
              Counselling <ChevronDown size={14} />
            </summary>
            <div className="nav-dropdown__panel">
              {services.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => startServiceEnquiry(service.id)}
                >
                  {service.title}
                  <ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          </details>
          <NavLink to="/colleges" className={navClass}>
            Colleges
          </NavLink>
          <NavLink to="/faqs" className={navClass}>
            FAQs
          </NavLink>
          <NavLink to="/contact" className={navClass}>
            Contact
          </NavLink>
        </nav>

        <button
          type="button"
          className="button button--primary header-cta"
          onClick={() => openEnquiry({ serviceType: "college" })}
        >
          Talk to us <ArrowUpRight size={16} />
        </button>
        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {primaryLinks.map(([label, to]) => (
            <Link key={to} to={to} onClick={closeMenu}>
              {label}
              <ArrowUpRight size={15} />
            </Link>
          ))}
          {services.map((service) => (
            <button
              key={service.id}
              type="button"
              className="mobile-nav__service"
              onClick={() => startServiceEnquiry(service.id)}
            >
              {service.title}
              <ArrowUpRight size={15} />
            </button>
          ))}
          <button
            type="button"
            className="button button--primary"
            onClick={() => startServiceEnquiry("college")}
          >
            Talk to us <ArrowUpRight size={16} />
          </button>
        </nav>
      )}
    </header>
  );
}
