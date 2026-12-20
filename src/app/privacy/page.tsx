import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How customer enquiry information is collected, protected and used.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-6">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-fg">Privacy Policy</h1>
      <p className="text-sm text-fg-muted">
        This draft privacy notice should be reviewed and finalized with your confirmed business name and contact email before public launch.
      </p>

      <div className="card-surface p-6 sm:p-8 space-y-5 text-sm text-fg-muted leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-fg">1. Information We Collect</h2>
          <p>
            When you submit an enquiry or quotation request, we collect only practical contact and requirement details: name, phone number, optional email, city/village, customer type, required service, optional monthly bill and message.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-fg">2. Purpose &amp; Consent</h2>
          <p>
            Enquiry details are used solely to respond to your solar consultation, assess service availability across Safidon, Jind, Panipat or nearby areas, and prepare requested quotations. We collect explicit contact consent on enquiry forms.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-fg">3. Access Control &amp; Security</h2>
          <p>
            Customer enquiries and internal notes are never published publicly. Access is restricted to authorized staff through role-based access control and database Row Level Security (RLS) policies in production.
          </p>
        </section>
        <section className="space-y-1.5">
          <h2 className="text-base font-bold text-fg">4. Testimonials &amp; Project Photos</h2>
          <p>
            Customer names, photographs and reviews are published only after genuine project completion and explicit customer approval.
          </p>
        </section>
      </div>
    </div>
  );
}
