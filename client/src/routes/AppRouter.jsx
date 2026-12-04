import { useEffect, useLayoutEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { services } from "../data/services.js";
import SiteLayout from "../components/layout/SiteLayout.jsx";
import HomePage from "../pages/public/HomePage.jsx";
import AboutPage from "../pages/public/AboutPage.jsx";
import CollegesPage from "../pages/public/CollegesPage.jsx";
import CollegeDetailPage from "../pages/public/CollegeDetailPage.jsx";
import FAQsPage from "../pages/public/FAQsPage.jsx";
import ContactPage from "../pages/public/ContactPage.jsx";
import LegalPage from "../pages/public/LegalPage.jsx";
import ServicePage from "../pages/public/ServicePage.jsx";
import NotFoundPage from "../pages/public/NotFoundPage.jsx";
import AdminPage from "../pages/admin/AdminPage.jsx";

const pageMetadata = {
  "/": [
    "Make your next move with more clarity",
    "Thoughtful student guidance for college, education funding and finding a place to stay.",
  ],
  "/about": [
    "About Unijio",
    "Learn how Unijio helps students work through connected education and student life decisions.",
  ],
  "/colleges": [
    "Colleges and universities",
    "Browse college listings by name, course, location or institution type.",
  ],
  "/faqs": [
    "Frequently asked questions",
    "Answers about Unijio's student support services and enquiry process.",
  ],
  "/contact": [
    "Contact Unijio",
    "Start an enquiry and choose how the Unijio team should follow up.",
  ],
  "/privacy": [
    "Privacy information",
    "Learn how details shared through a Unijio enquiry are handled.",
  ],
  "/terms": [
    "Website terms",
    "Information about using the Unijio website and sending an enquiry.",
  ],
};

const staffPageMetadata = {
  "/admin": [
    "Enquiry dashboard",
    "Monitor student requests and see what needs attention.",
  ],
  "/admin/enquiries": [
    "Enquiries",
    "Search, review and follow up on student requests.",
  ],
  "/admin/counsellors": [
    "Counsellor team",
    "Manage staff access and assigned enquiry workload.",
  ],
  "/admin/colleges": [
    "College listings",
    "Maintain institution profiles published on the Unijio website.",
  ],
  "/admin/settings": [
    "Website settings",
    "Manage public business details and notification delivery.",
  ],
};

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const service = services.find((item) => item.to === pathname);
    const metadata =
      pageMetadata[pathname] ||
      (service
        ? [service.title, service.text]
        : pathname.startsWith("/admin")
          ? staffPageMetadata[pathname] || [
              "Staff dashboard | Unijio",
              "Authorized staff access for Unijio enquiries.",
            ]
          : pathname.startsWith("/colleges/")
            ? [
                "Institution details | Unijio",
                "View college details and send an enquiry to the Unijio team.",
              ]
            : [
                "Page not found | Unijio",
                "The requested Unijio page could not be found.",
              ]);
    document.title = `${metadata[0]} | Unijio`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", metadata[1]);
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute(
        "content",
        pathname.startsWith("/admin") ? "noindex, nofollow" : "index, follow",
      );
  }, [pathname]);

  return null;
}

export default function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <RouteMetadata />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="colleges" element={<CollegesPage />} />
          <Route path="colleges/:slug" element={<CollegeDetailPage />} />
          <Route path="faqs" element={<FAQsPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy" element={<LegalPage privacy />} />
          <Route path="terms" element={<LegalPage privacy={false} />} />
          <Route path="counselling/:slug" element={<ServicePage />} />
        </Route>
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
