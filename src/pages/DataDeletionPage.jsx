import { FiArrowLeft } from 'react-icons/fi';
import { Link } from '../lib/router';
import './information.css';

function DataDeletionPage() {
  return (
    <main className="info-page">
      <div className="container-shell info-article">
        <Link to="/policies" className="info-back"><FiArrowLeft aria-hidden="true" /> All policies</Link>
        <header className="info-intro">
          <p className="info-kicker">Data &amp; privacy</p>
          <h1>Request deletion of your data</h1>
          <p className="info-summary">
            If you have used Teviq through a website chat, WhatsApp, or Instagram, you can ask us to delete personal data associated with your conversations. Brand workspace owners can also request deletion of their workspace data.
          </p>
        </header>

        <div className="glass-panel info-prose">
          <section>
            <h2>How to make a request</h2>
            <p>
              Email <a href="mailto:helloteviq@gmail.com?subject=Data%20deletion%20request">helloteviq@gmail.com</a> with the subject “Data deletion request”. Tell us which Teviq-connected brand you contacted and which channel you used. Include only the email address, phone number, or Instagram username needed to locate your data. Do not send passwords, access tokens, or payment-card details.
            </p>
          </section>

          <section>
            <h2>What happens next</h2>
            <p>
              We may ask you to verify that you control the account or contact detail associated with the request. Once verified, we will identify the relevant Teviq records, explain what can be deleted and whether any information must be retained for legal or security reasons, and confirm when the request has been completed.
            </p>
          </section>

          <section>
            <h2>Connected accounts</h2>
            <p>
              Disconnecting an integration and deleting past support conversations are separate requests. Please tell us if you want both, so we can confirm what action has been taken for your account and Teviq records.
            </p>
          </section>
          <p className="info-note">
            For more information about how Teviq handles support data, read our <Link to="/privacy">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}

export default DataDeletionPage;
