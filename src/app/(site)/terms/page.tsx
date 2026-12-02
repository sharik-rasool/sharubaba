import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms & Conditions",
    description:
        "Read the official terms and conditions for using Sharik Rasool's website and SEO services. Learn about service deliverables, digital delivery, and legal terms.",
    alternates: { canonical: "https://www.sharikrasool.com/terms" },
};

export default function TermsPage() {
    return (
        <section className="section">
            <div className="container-narrow prose-custom">
                <h1 className="text-3xl md:text-4xl font-bold mb-8">Terms &amp; Conditions</h1>
                <p className="text-muted-foreground mb-6">Last updated: December 2026</p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Acceptance of Terms</h2>
                <p className="text-muted-foreground mb-4">
                    By accessing this website or purchasing consulting services or audit reports, you agree to be bound by these terms and conditions.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Services &amp; Digital Delivery</h2>
                <p className="text-muted-foreground mb-4">
                    Our SEO consulting services and custom SEO &amp; Backlink Audits are delivered digitally via email (in PDF and spreadsheet formats) within 24–48 business hours of order confirmation. No physical shipping is required.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Intellectual Property</h2>
                <p className="text-muted-foreground mb-4">
                    All website content and proprietary audit templates remain the intellectual property of Sharik Rasool unless otherwise agreed in writing.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Limitation of Liability &amp; Contact</h2>
                <p className="text-muted-foreground">
                    We are not liable for indirect or consequential damages arising from search engine algorithm changes. For support, email{" "}
                    <a href="mailto:hello@sharikrasool.com" className="text-primary underline">
                        hello@sharikrasool.com
                    </a>.
                </p>
            </div>
        </section>
    );
}
