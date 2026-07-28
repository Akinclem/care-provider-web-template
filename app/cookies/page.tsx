import type { Metadata } from "next";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Learn how Care Business Group uses cookies and similar technologies, and how you can manage your preferences.",
  alternates: {
    canonical: "/cookies",
  },
};

export default function CookiePolicyPage() {
  return (
    <>
      <section className="page-header">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl sm:text-5xl font-bold">Cookie Policy</h1>
          <p className="mt-4 text-lg text-navy-200">
            How we use cookies and similar technologies on this website.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 prose prose-navy max-w-none">
          <p className="text-sm text-navy-500">Last updated: 30 March 2026</p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">1. What are cookies?</h2>
          <p className="text-navy-600 leading-relaxed">
            Cookies are small text files placed on your device when you visit a website. They help
            websites function, remember preferences, or measure how the site is used.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">2. How we use cookies</h2>
          <p className="text-navy-600 leading-relaxed">
            This website currently uses only <strong>strictly necessary cookies</strong> to make the
            website work properly and to keep it secure. These include session cookies used, where
            applicable, for admin authentication. Strictly necessary cookies do not require your
            consent because they are essential to the service you have requested through this website.
          </p>
          <p className="text-navy-600 leading-relaxed mt-4">
            We do not currently use analytics, advertising, or marketing cookies. If this changes, we
            will update this policy and, where required by law, ask for your consent before using
            non-essential cookies.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">3. Managing cookies</h2>
          <p className="text-navy-600 leading-relaxed">
            You can manage and delete cookies through your browser settings. Please note that disabling
            strictly necessary cookies may affect how this website works. For more information, see the
            help section of your browser.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">4. Third-party links</h2>
          <p className="text-navy-600 leading-relaxed">
            Our website may include links to third-party websites. We are not responsible for the
            cookie or privacy practices of other websites, and we encourage you to read their
            information separately.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">5. Changes to this policy</h2>
          <p className="text-navy-600 leading-relaxed">
            We may update this Cookie Policy from time to time to reflect changes to the website or
            legal requirements. Any updates will be posted on this page with a revised &ldquo;Last updated&rdquo; date.
          </p>

          <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">6. Contact us</h2>
          <p className="text-navy-600 leading-relaxed">
            If you have any questions about this Cookie Policy, please contact us:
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
        </div>
      </section>
    </>
  );
}
