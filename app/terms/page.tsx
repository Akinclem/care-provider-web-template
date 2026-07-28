import type { Metadata } from "next";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
    title: "Terms and Conditions",
    description:
        "Read the terms governing use of the Care Business Group website, including acceptable use, content, enquiries and liability.",
    alternates: {
        canonical: "/terms",
    },
};

export default function TermsPage() {
    return (
        <>
            <section className="page-header">
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">Terms of Service</h1>
                    <p className="mt-4 text-lg text-navy-200">
                        The terms and conditions governing use of our website and services.
                    </p>
                </div>
            </section>

            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 prose prose-navy max-w-none">
                    <p className="text-sm text-navy-500">Last updated: 30 March 2026</p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">1. About These Terms</h2>
                    <p className="text-navy-600 leading-relaxed">
                        These Terms and Conditions govern your use of the {SITE.name} website.
                        By accessing or using this website, you agree to these terms. If you do not agree
                        with them, please do not use the website.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">2. About Us</h2>
                    <p className="text-navy-600 leading-relaxed">
                        This website is operated by {SITE.name} Limited, a company registered in Scotland
                        (Company No. {SITE.companyNumber}), with registered address: {SITE.address}.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">3. Care Agreements</h2>
                    <p className="text-navy-600 leading-relaxed">
                        Specific care services are governed by individual care agreements between {SITE.name} and
                        the client (or their representative). These agreements detail the scope of care, fees,
                        cancellation terms, and other arrangements. This website does not constitute a care agreement.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">4. Website Use</h2>
                    <p className="text-navy-600 leading-relaxed">You agree not to:</p>
                    <ul className="text-navy-600 space-y-2">
                        <li>Use this website for any unlawful purpose</li>
                        <li>Submit false or misleading information through our forms</li>
                        <li>Attempt to gain unauthorised access to our systems</li>
                        <li>Introduce malware or conduct any form of cyber attack</li>
                    </ul>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">5. Intellectual Property</h2>
                    <p className="text-navy-600 leading-relaxed">
                        All content on this website — including text, images, logos, and design — is the property
                        of {SITE.name} and is protected by copyright law. You may not reproduce, distribute, or
                        use any content without our written permission.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">6. Reviews & User Content</h2>
                    <p className="text-navy-600 leading-relaxed">
                        By submitting a review through our website, you grant {SITE.name} permission to publish
                        it on our website and marketing materials. We reserve the right to moderate, edit, or
                        remove reviews at our discretion. Reviews must be genuine and not contain offensive,
                        defamatory, or misleading content.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">7. Limitation of Liability</h2>
                    <p className="text-navy-600 leading-relaxed">
                        While we strive to keep our website accurate and up to date, we make no warranties about
                        the completeness or reliability of information on this site. Our website content is provided
                        for general information and does not constitute medical or care advice.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">8. Complaints</h2>
                    <p className="text-navy-600 leading-relaxed">
                        If you are unhappy with any aspect of our service, please contact us directly.
                        You may also raise concerns with the Care Inspectorate. We are committed to resolving
                        complaints promptly and fairly.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">9. Changes to These Terms</h2>
                    <p className="text-navy-600 leading-relaxed">
                        We may update these Terms from time to time. Continued use of our website after changes
                        constitutes acceptance of the revised Terms.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">10. Contact</h2>
                    <p className="text-navy-600 leading-relaxed">
                        For questions about these Terms, please contact us:
                    </p>
                    <p className="text-navy-600">
                        Email: <a href={`mailto:${SITE.email}`} className="text-CareBusiness-600 hover:underline">{SITE.email}</a><br />
                        Phone: {SITE.phone}<br />
                        Address: {SITE.address}
                    </p>
                </div>
            </section>
        </>
    );
}
