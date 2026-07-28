import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Complaints Policy",
  description:
    "Read how Care Business Group handles complaints, concerns and feedback, and how to raise an issue with our service.",
  alternates: {
    canonical: "/complaints",
  },
};

export default function ComplaintsPage() {
  return (
    <>
      <section className="page-header">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-bold">Complaints Policy</h1>
          <p className="mt-4 text-lg text-navy-200">
            How to raise a concern or make a complaint about our service.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 prose prose-navy max-w-none">
          <p className="text-sm text-navy-500">Last updated: 30 March 2026</p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">1. Our commitment</h2>
          <p className="text-navy-600 leading-relaxed">
            Care Business Group is committed to listening to concerns, responding fairly and
            learning from complaints. We take all complaints seriously and aim to resolve issues
            promptly, respectfully and transparently. Complaints can help us put things right where
            something has gone wrong, explain what happened, and improve the quality of our service.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">2. Who can make a complaint?</h2>
          <p className="text-navy-600 leading-relaxed">
            A complaint can be made by a client, a family member, friend, representative, advocate,
            or a professional involved in the person&apos;s care or support. If you are raising a complaint
            on someone else&apos;s behalf, we may need to check that you have their authority or consent
            to do so, unless there is a safeguarding reason to proceed differently.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">3. What can a complaint be about?</h2>
          <p className="text-navy-600 leading-relaxed">A complaint may relate to:</p>
          <ul className="text-navy-600 space-y-2">
            <li>The standard or quality of care or support provided</li>
            <li>Communication or conduct</li>
            <li>Missed visits, delays or reliability concerns</li>
            <li>Staff behaviour</li>
            <li>Safety, dignity, privacy or respect</li>
            <li>The way a concern or issue was previously handled</li>
            <li>Any part of our service that you believe has fallen below a reasonable standard</li>
          </ul>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">4. Raising a concern informally</h2>
          <p className="text-navy-600 leading-relaxed">
            If possible, we encourage you to raise concerns as soon as they arise with the member of
            staff involved or with the service manager. Many problems can be resolved quickly through
            an early conversation. You do not have to raise the issue informally before making a
            formal complaint.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">5. How to make a formal complaint</h2>
          <p className="text-navy-600 leading-relaxed">
            You can make a complaint by contacting us using any of the following methods:
          </p>
          <p className="text-navy-600">
            <strong>By phone:</strong> {SITE.phone}<br />
            <strong>By email:</strong>{" "}
            <a href={`mailto:${SITE.email}`} className="text-CareBusiness-600 hover:underline">
              {SITE.email}
            </a>
            <br />
            <strong>By post:</strong> {SITE.name} Limited, {SITE.address}
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">6. What information to include</h2>
          <p className="text-navy-600 leading-relaxed">
            To help us investigate your complaint, please include your name and contact details, the
            name of the person receiving support (if different), what happened, when and where it
            happened, who was involved if known, and what outcome you are seeking. You can still
            complain even if you do not have all of this information.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">7. Our target timescales</h2>
          <ul className="text-navy-600 space-y-2">
            <li><strong>Acknowledgement:</strong> We aim to acknowledge formal complaints within 3 working days.</li>
            <li><strong>Full response:</strong> We aim to provide a full response within 20 working days where possible.</li>
            <li><strong>If more time is needed:</strong> We will let you know and provide an updated timeframe.</li>
          </ul>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">8. Safeguarding and urgent concerns</h2>
          <p className="text-navy-600 leading-relaxed">
            If your complaint raises concerns about immediate risk, abuse, neglect, serious harm or
            safeguarding, we may need to take urgent action and may refer the matter to the appropriate
            authority or emergency service. Protecting the safety and wellbeing of people receiving
            care will always come first.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">9. If you are not satisfied</h2>
          <p className="text-navy-600 leading-relaxed">
            If you remain unhappy after receiving our response, you can contact us again and ask for
            the matter to be reviewed internally by a more senior person where appropriate. You may
            also have the right to raise a complaint with the relevant care regulator. Contact details
            for external regulators will be added to this page once our service registration is complete.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">10. Data protection complaints</h2>
          <p className="text-navy-600 leading-relaxed">
            If your complaint is about how we have handled your personal information, please tell us
            first so we can try to put things right. You also have the right to complain to the
            Information Commissioner&apos;s Office (ICO) at{" "}
            <a
              href="https://ico.org.uk"
              target="_blank"
              rel="noopener noreferrer"
              className="text-CareBusiness-600 hover:underline"
            >
              ico.org.uk
            </a>.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">11. Contact us</h2>
          <p className="text-navy-600 leading-relaxed">
            To make a complaint or discuss a concern, please contact:
          </p>
          <p className="text-navy-600">
            <strong>{SITE.name} Limited</strong><br />
            {SITE.address}<br />
            Email:{" "}
            <a href={`mailto:${SITE.email}`} className="text-CareBusiness-600 hover:underline">
              {SITE.email}
            </a>
            <br />
            Phone: {SITE.phone}
          </p>

          <div className="mt-10 p-6 rounded-2xl bg-CareBusiness-50 border border-CareBusiness-200">
            <p className="text-navy-700 font-semibold mb-2">Need to speak to us about a concern?</p>
            <p className="text-sm text-navy-600 mb-4">
              We are here to help. Contact us directly or use our enquiry form.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-CareBusiness-600 px-6 py-3 font-semibold text-white hover:bg-CareBusiness-700 transition-all text-sm"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
