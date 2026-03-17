import Link from "next/link";
import { Home, ArrowLeft, Phone } from "lucide-react";
import { SITE } from "@/lib/constants";

export default function NotFound() {
    return (
        <>
            <section className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900 text-white overflow-hidden min-h-[70vh] flex items-center">
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
                <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-zenith-500/10 rounded-full blur-3xl" />

                <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20 text-center">
                    <p className="font-display text-8xl sm:text-9xl font-bold bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                        404
                    </p>
                    <h1 className="mt-4 font-display text-3xl sm:text-4xl font-bold">
                        Page Not Found
                    </h1>
                    <p className="mt-4 text-lg text-navy-300 max-w-md mx-auto leading-relaxed">
                        Sorry, we couldn&apos;t find the page you&apos;re looking for. It may have been moved or
                        no longer exists.
                    </p>

                    <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-7 py-3.5 font-semibold text-white hover:from-zenith-400 hover:to-zenith-500 transition-all shadow-xl shadow-zenith-500/25"
                        >
                            <Home className="h-5 w-5" />
                            Back to Home
                        </Link>
                        <Link
                            href="/contact"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/20 px-7 py-3.5 font-semibold text-white hover:bg-white/10 transition-all backdrop-blur-sm"
                        >
                            <Phone className="h-5 w-5" />
                            Contact Us
                        </Link>
                    </div>

                    <p className="mt-12 text-sm text-navy-400">
                        Need help? Call us on{" "}
                        <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="text-zenith-400 hover:underline">
                            {SITE.phone}
                        </a>
                    </p>
                </div>
            </section>
        </>
    );
}
