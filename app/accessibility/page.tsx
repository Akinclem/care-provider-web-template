import type { Metadata } from "next";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
    title: "Accessibility Statement",
    description:
        "Care Business Group's commitment to making our website accessible to all users, including those with disabilities. WCAG 2.1 AA compliance.",
    alternates: {
        canonical: "/accessibility",
    },
};

export default function AccessibilityPage() {
    return (
        <>
            <section className="page-header">
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">Accessibility Statement</h1>
                    <p className="mt-4 text-lg text-navy-200">
                        Our commitment to making our website accessible to everyone.
                    </p>
                </div>
            </section>

            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 prose prose-navy max-w-none">
                    <p className="text-sm text-navy-500">Last updated: January 2025</p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">Our Commitment</h2>
                    <p className="text-navy-600 leading-relaxed">
                        {SITE.name} is committed to ensuring digital accessibility for people with disabilities.
                        We continually work to improve the user experience for everyone and apply the relevant
                        accessibility standards.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">Standards</h2>
                    <p className="text-navy-600 leading-relaxed">
                        We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 at Level AA.
                        These guidelines explain how to make web content more accessible to people with a wide
                        range of disabilities.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">What We&apos;ve Done</h2>
                    <ul className="text-navy-600 space-y-2">
                        <li>Semantic HTML structure throughout the website</li>
                        <li>Sufficient colour contrast ratios across all text and backgrounds</li>
                        <li>Descriptive alt text on all images</li>
                        <li>Keyboard-navigable interface with visible focus indicators</li>
                        <li>Properly labelled form fields and inputs</li>
                        <li>Responsive design that works on all screen sizes</li>
                        <li>Skip-to-content navigation support</li>
                        <li>ARIA attributes where appropriate</li>
                    </ul>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">Known Limitations</h2>
                    <p className="text-navy-600 leading-relaxed">
                        While we strive for full accessibility, some areas may have limitations. We are actively
                        working to identify and resolve any issues. If you encounter any accessibility barriers,
                        please let us know.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">Assistive Technologies</h2>
                    <p className="text-navy-600 leading-relaxed">
                        Our website is designed to be compatible with common assistive technologies, including:
                    </p>
                    <ul className="text-navy-600 space-y-2">
                        <li>Screen readers (JAWS, NVDA, VoiceOver)</li>
                        <li>Screen magnification software</li>
                        <li>Speech recognition software</li>
                        <li>Keyboard-only navigation</li>
                    </ul>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">Browser Compatibility</h2>
                    <p className="text-navy-600 leading-relaxed">
                        This website is optimised for the latest versions of Chrome, Firefox, Safari, and Edge.
                        We recommend keeping your browser up to date for the best experience.
                    </p>

                    <h2 className="font-display text-2xl font-bold text-navy-900 mt-10">Feedback</h2>
                    <p className="text-navy-600 leading-relaxed">
                        We welcome your feedback on the accessibility of our website. If you experience any
                        difficulty accessing content, or have suggestions for improvement, please contact us:
                    </p>
                    <p className="text-navy-600">
                        Email: <a href={`mailto:${SITE.email}`} className="text-CareBusiness-600 hover:underline">{SITE.email}</a><br />
                        Phone: {SITE.phone}<br />
                        Address: {SITE.address}
                    </p>
                    <p className="text-navy-600 leading-relaxed mt-4">
                        We aim to respond to accessibility feedback within 5 working days.
                    </p>
                </div>
            </section>
        </>
    );
}
