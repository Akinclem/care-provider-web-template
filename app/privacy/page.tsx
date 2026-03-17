import { SITE } from "@/lib/constants";

export const metadata = {
    title: `Privacy Policy — ${SITE.name}`,
};

export default function PrivacyPolicyPage() {
    return (
        <>
            <section className="page-header">
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">Privacy Policy</h1>
                    <p className="mt-4 text-lg text-navy-200">
                        How we collect, use, and protect your personal information.
                    </p>
                </div>
            </section>

            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 prose prose-navy max-w-none">
                    <p className="text-sm text-navy-500">Last updated: January 2025</p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">1. Who We Are</h2>
                    <p className="text-navy-600 leading-relaxed">
                        {SITE.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;) is a registered care provider in Scotland.
                        We are committed to protecting and respecting your privacy in accordance with the UK
                        General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">2. Information We Collect</h2>
                    <p className="text-navy-600 leading-relaxed">We may collect the following personal data:</p>
                    <ul className="text-navy-600 space-y-2">
                        <li>Name, address, telephone number, and email address</li>
                        <li>Health and care needs information (for care assessments)</li>
                        <li>Employment history and qualifications (for job applications)</li>
                        <li>PVG scheme membership details</li>
                        <li>Next of kin and emergency contact details</li>
                        <li>Information you provide via our website contact form</li>
                    </ul>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">3. How We Use Your Information</h2>
                    <p className="text-navy-600 leading-relaxed">We use personal data to:</p>
                    <ul className="text-navy-600 space-y-2">
                        <li>Provide and manage your care services</li>
                        <li>Respond to your enquiries and requests</li>
                        <li>Process job applications</li>
                        <li>Comply with legal and regulatory obligations (e.g. Care Inspectorate, SSSC)</li>
                        <li>Improve our services and website</li>
                    </ul>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">4. Legal Basis for Processing</h2>
                    <p className="text-navy-600 leading-relaxed">
                        We process personal data under the following lawful bases: consent, legitimate interest,
                        contractual necessity, and legal obligation. Special category health data is processed
                        under the substantial public interest condition for health and social care purposes.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">5. Data Sharing</h2>
                    <p className="text-navy-600 leading-relaxed">
                        We do not sell your personal data. We may share information with healthcare professionals,
                        regulatory bodies (Care Inspectorate, SSSC), local authorities, and emergency services
                        where required for your care or by law.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">6. Data Retention</h2>
                    <p className="text-navy-600 leading-relaxed">
                        We retain personal data only for as long as necessary to fulfil the purposes for which it
                        was collected, or as required by law. Care records are retained in line with NHS Scotland
                        retention guidance.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">7. Your Rights</h2>
                    <p className="text-navy-600 leading-relaxed">Under UK GDPR, you have the right to:</p>
                    <ul className="text-navy-600 space-y-2">
                        <li>Access your personal data (Subject Access Request)</li>
                        <li>Rectify inaccurate data</li>
                        <li>Request erasure of your data</li>
                        <li>Restrict or object to processing</li>
                        <li>Data portability</li>
                        <li>Withdraw consent at any time</li>
                    </ul>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">8. Cookies</h2>
                    <p className="text-navy-600 leading-relaxed">
                        Our website uses essential cookies to ensure basic functionality. We do not use tracking
                        or advertising cookies. Session cookies are used for admin authentication and are deleted
                        when your browser is closed or the session expires.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">9. Contact Us</h2>
                    <p className="text-navy-600 leading-relaxed">
                        If you have questions about this policy or wish to exercise your rights, please contact us:
                    </p>
                    <p className="text-navy-600">
                        Email: <a href={`mailto:${SITE.email}`} className="text-zenith-600 hover:underline">{SITE.email}</a><br />
                        Phone: {SITE.phone}<br />
                        Address: {SITE.address}
                    </p>
                    <p className="text-navy-600 leading-relaxed mt-4">
                        You also have the right to lodge a complaint with the Information Commissioner&apos;s Office
                        (ICO) at <span className="text-zenith-600">ico.org.uk</span>.
                    </p>
                </div>
            </section>
        </>
    );
}
