import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Refund & Cancellation Policy",
    description:
        "Read the official refund and cancellation policy for Sharik Rasool's SEO and link building services, including our $15 SEO audit money-back guarantee.",
    alternates: { canonical: "https://www.sharikrasool.com/refund-policy" },
};

export default function RefundPolicyPage() {
    return (
        <section className="section">
            <div className="container-narrow prose-custom">
                <h1 className="text-3xl md:text-4xl font-bold mb-8">Refund &amp; Cancellation Policy</h1>
                <p className="text-muted-foreground mb-6">Last updated: December 2026</p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">$15 SEO &amp; Backlink Audit Guarantee</h2>
                <p className="text-muted-foreground mb-4">
                    Our custom SEO &amp; Backlink Audit includes a 100% money-back guarantee. If your delivered audit report does not provide at least 3 clear, actionable insights to improve your organic rankings and backlink profile, request a refund within 7 days of delivery for a full refund.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Service Cancellation</h2>
                <p className="text-muted-foreground mb-4">
                    Retainer and link-building clients may cancel ongoing services with 30 days written notice. Work already rendered prior to cancellation will be billed, and any unrendered pre-paid balance is eligible for a prorated refund.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Refund Processing Timeline</h2>
                <p className="text-muted-foreground mb-4">
                    Approved refunds are initiated immediately and credited back to the original payment method within 5–7 business days, depending on your bank or card issuer.
                </p>

                <h2 className="text-2xl font-semibold mt-8 mb-4">Contact &amp; Dispute Resolution</h2>
                <p className="text-muted-foreground">
                    All billing questions or refund requests are handled promptly via direct communication. Contact{" "}
                    <a href="mailto:hello@sharikrasool.com" className="text-primary underline">
                        hello@sharikrasool.com
                    </a>{" "}
                    with your order reference ID.
                </p>
            </div>
        </section>
    );
}
