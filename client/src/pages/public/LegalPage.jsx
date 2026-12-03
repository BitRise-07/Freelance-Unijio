import { Link } from "react-router-dom";
import PageHero from "../../components/common/PageHero.jsx";
import { usePublicSettings } from "../../hooks/usePublicSettings.js";

export default function LegalPage({ privacy }) {
  const settings = usePublicSettings();
  return privacy ? (
    <PrivacyPage settings={settings} />
  ) : (
    <TermsPage settings={settings} />
  );
}

function PrivacyPage({ settings }) {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Your information, handled with care."
        text="A clear summary of the details Unijio asks for and how they support your enquiry."
        compact
      />
      <article className="container legal-content section">
        <h2>Information you share</h2>
        <p>
          When you send an enquiry, Unijio may collect your name, email address,
          contact and WhatsApp numbers, preferred contact method, service
          choices and the message or preferences you provide.
        </p>
        <h2>How it is used</h2>
        <p>
          The details are used to receive and respond to your request,
          coordinate follow-up and keep an enquiry record for authorized staff.
          Students do not need to create an account.
        </p>
        <h2>Who can access it</h2>
        <p>
          Enquiry details are available to authorized Unijio administrators and
          counsellors. The website uses its configured database and email
          service to store enquiries and send requested notifications.
        </p>
        <h2>Information to leave out</h2>
        <p>
          Do not send passwords, bank account numbers, payment card details or
          sensitive financial documents through the initial enquiry form.
        </p>
        <h2>Questions or requests</h2>
        <p>
          For questions about information you have shared, contact Unijio
          {settings.businessEmail ? (
            <>
              {" "}
              at{" "}
              <a href={`mailto:${settings.businessEmail}`}>
                {settings.businessEmail}
              </a>
            </>
          ) : (
            " using the contact details on the Contact page"
          )}
          .
        </p>
        <p>
          If you have a question about an enquiry you submitted, contact the
          team through the Contact page.
        </p>
      </article>
    </>
  );
}

function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Terms"
        title="A useful place to start a conversation."
        text="These notes explain what an enquiry through the Unijio website does and does not mean."
        compact
      />
      <article className="container legal-content section">
        <h2>Information and guidance</h2>
        <p>
          Website information is general and is provided to help you decide
          whether to ask a question. A submitted enquiry is a request for
          follow-up; it is not an admission decision, loan offer, accommodation
          booking or service contract.
        </p>
        <h2>Listings and availability</h2>
        <p>
          Institution information is shown only after it is added by Unijio. A
          listing does not guarantee admission eligibility, course availability
          or a current relationship with the institution. Accommodation and
          lending decisions depend on the relevant provider.
        </p>
        <h2>Your enquiry</h2>
        <p>
          Please provide contact details you can access and information that is
          relevant to your request. Do not submit confidential financial
          credentials or documents through the initial enquiry form.
        </p>
        <h2>Further arrangements</h2>
        <p>
          Any service scope, fees, timelines or third-party arrangements should
          be confirmed directly with Unijio before you rely on them.
        </p>
        <p>
          If you have questions about a service or its arrangements, contact the
          team before proceeding.
        </p>
        <Link to="/contact" className="text-link">
          Contact Unijio <span aria-hidden="true">→</span>
        </Link>
      </article>
    </>
  );
}
