import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import AuditOrder from "@/models/AuditOrder";
import { sendSeoAuditNotifications } from "@/lib/seoAuditNotifications";

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      request.headers.get("cf-connecting-ip")?.trim() ||
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
      "127.0.0.1";

    const body = await request.json();
    const { website, name, email, competitors, targetKeywords, notes, honeypot } = body;

    if (honeypot) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    if (!website || !name || !email) {
      return NextResponse.json(
        { error: "Please provide your website URL, name, and email address." },
        { status: 400 }
      );
    }

    let orderRecord = null;
    try {
      await connectDB();
      orderRecord = await AuditOrder.create({
        website: website.trim(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        competitors: competitors ? competitors.trim() : "",
        targetKeywords: targetKeywords ? targetKeywords.trim() : "",
        notes: notes ? notes.trim() : "",
        price: 15,
        currency: "USD",
        status: "pending",
        paymentProvider: "manual",
        paymentStatus: "pending",
        ipAddress: ip,
      });
    } catch (dbErr) {
      console.warn("[SEO AUDIT ORDER] DB save warning:", dbErr);
    }

    const orderId = orderRecord?._id
      ? String(orderRecord._id)
      : "AUDIT-" + Date.now().toString(36).toUpperCase();

    await sendSeoAuditNotifications({
      orderId,
      website: website.trim(),
      name: name.trim(),
      email: email.trim(),
      competitors: competitors?.trim(),
      targetKeywords: targetKeywords?.trim(),
      notes: notes?.trim(),
      ip,
      userAgent: request.headers.get("user-agent") || "Mozilla/5.0",
      requestOrigin: request.headers.get("origin") || "https://www.sharikrasool.com",
      referer: request.headers.get("referer") || "https://www.sharikrasool.com/seo-audit",
      isPaid: false,
      amountDisplay: "$15 USD",
    });

    return NextResponse.json({
      success: true,
      message: "Your $15 SEO Audit order has been received successfully!",
      orderId,
    });
  } catch (error) {
    console.error("[SEO AUDIT ORDER API ERROR]", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while placing your audit order." },
      { status: 500 }
    );
  }
}
