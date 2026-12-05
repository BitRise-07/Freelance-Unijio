import { useEffect, useRef, useState } from "react";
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
  ["Contact", "/contact"],
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const mobileMenuButtonRef = useRef(null);
  const servicesMenuRef = useRef(null);
  const { openEnquiry } = useEnquiryModal();
  const closeMenu = () => setMobileOpen(false);

  useEffect(() => {
    const closeOnOutsidePointer = (event) => {
      if (!headerRef.current?.contains(event.target)) setMobileOpen(false);
      if (
        servicesMenuRef.current?.open &&
        !servicesMenuRef.current.contains(event.target)
      ) {
        servicesMenuRef.current.open = false;
      }
    };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setMobileOpen(false);
      if (servicesMenuRef.current?.open) {
        servicesMenuRef.current.open = false;
        servicesMenuRef.current.querySelector("summary")?.focus();
      } else if (headerRef.current?.contains(document.activeElement)) {
        mobileMenuButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const openServicesOnHover = () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      servicesMenuRef.current.open = true;
    }
  };
  const closeServicesOnLeave = () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      servicesMenuRef.current.open = false;
    }
  };

  const startServiceEnquiry = (serviceType) => {
    if (servicesMenuRef.current) servicesMenuRef.current.open = false;
    closeMenu();
    openEnquiry({ serviceType });
  };

  return (
    <header ref={headerRef} className="site-header">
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
          <details
            className="nav-dropdown"
            ref={servicesMenuRef}
            onMouseEnter={openServicesOnHover}
            onMouseLeave={closeServicesOnLeave}
            onFocus={(event) => {
              event.currentTarget.open = true;
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                event.currentTarget.open = false;
              }
            }}
          >
            <summary
              onClick={(event) => {
                if (
                  window.matchMedia("(hover: hover) and (pointer: fine)")
                    .matches
                ) {
                  event.preventDefault();
                  servicesMenuRef.current.open = true;
                }
              }}
            >
              Counselling <ChevronDown size={14} />
            </summary>
            <div className="nav-dropdown__panel">
              {services.map((service) => (
                <Link
                  key={service.id}
                  to={service.to}
                  onClick={() => {
                    if (servicesMenuRef.current) {
                      servicesMenuRef.current.open = false;
                    }
                  }}
                >
                  {service.title}
                  <ArrowUpRight size={14} />
                </Link>
              ))}
            </div>
          </details>
          <NavLink to="/contact" className={navClass}>
            Contact
          </NavLink>
        </nav>

        <button
          type="button"
          className="button button--primary header-cta"
          onClick={() => openEnquiry({ serviceType: "college" })}
        >
          Get guidance <ArrowUpRight size={16} />
        </button>
        <button
          ref={mobileMenuButtonRef}
          className="mobile-menu-button"
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {mobileOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {primaryLinks.map(([label, to]) => (
            <Link key={to} to={to} onClick={closeMenu}>
              {label}
              <ArrowUpRight size={15} />
            </Link>
          ))}
          <div className="mobile-nav__services" aria-label="Counselling services">
            <p className="mobile-nav__label">Counselling</p>
            {services.map((service) => (
              <Link
                key={service.id}
                to={service.to}
                className="mobile-nav__service"
                onClick={closeMenu}
              >
                {service.title}
                <ArrowUpRight size={15} />
              </Link>
            ))}
          </div>
          <button
            type="button"
            className="button button--primary"
            onClick={() => startServiceEnquiry("college")}
          >
            Get college guidance <ArrowUpRight size={16} />
          </button>
        </nav>
      )}
    </header>
  );
}
