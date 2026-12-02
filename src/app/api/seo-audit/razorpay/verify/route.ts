import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import AuditOrder from "@/models/AuditOrder";
import { sendSeoAuditNotifications } from "@/lib/seoAuditNotifications";

async function computeHmacSha256Hex(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function POST(request: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret is not configured on the server." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body as {
      orderId?: string;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment verification fields." },
        { status: 400 }
      );
    }

    const expectedSig = await computeHmacSha256Hex(
      keySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`
    );

    if (!timingSafeEqualHex(expectedSig, razorpay_signature.toLowerCase())) {
      return NextResponse.json(
        { error: "Invalid payment signature. Verification failed." },
        { status: 400 }
      );
    }

    await connectDB();
    const orderRecord = await AuditOrder.findOne(
      orderId ? { _id: orderId } : { razorpayOrderId: razorpay_order_id }
    );

    if (!orderRecord) {
      return NextResponse.json({ error: "Audit order record not found." }, { status: 404 });
    }

    if (orderRecord.razorpayOrderId && orderRecord.razorpayOrderId !== razorpay_order_id) {
      return NextResponse.json(
        { error: "Razorpay order mismatch for this audit record." },
        { status: 400 }
      );
    }

    const alreadyPaid = orderRecord.paymentStatus === "paid";

    orderRecord.status = "processing";
    orderRecord.paymentProvider = "razorpay";
    orderRecord.paymentStatus = "paid";
    orderRecord.razorpayOrderId = razorpay_order_id;
    orderRecord.razorpayPaymentId = razorpay_payment_id;
    orderRecord.razorpaySignature = razorpay_signature;
    orderRecord.paidAmount = orderRecord.price;
    orderRecord.paidCurrency = orderRecord.currency;
    await orderRecord.save();

    const amountDisplay =
      orderRecord.currency === "INR"
        ? `₹${orderRecord.price.toLocaleString("en-IN")} INR`
        : `$${orderRecord.price} USD`;

    if (!alreadyPaid) {
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
        request.headers.get("x-real-ip")?.trim() ||
        request.headers.get("cf-connecting-ip")?.trim() ||
        orderRecord.ipAddress ||
        "127.0.0.1";

      await sendSeoAuditNotifications({
        orderId: String(orderRecord._id),
        website: orderRecord.website,
        name: orderRecord.name,
        email: orderRecord.email,
        competitors: orderRecord.competitors,
        targetKeywords: orderRecord.targetKeywords,
        notes: orderRecord.notes,
        ip,
        userAgent: request.headers.get("user-agent") || "Mozilla/5.0",
        requestOrigin: request.headers.get("origin") || "https://www.sharikrasool.com",
        referer: request.headers.get("referer") || "https://www.sharikrasool.com/seo-audit",
        isPaid: true,
        paymentId: razorpay_payment_id,
        amountDisplay,
      });
    }

    return NextResponse.json({
      success: true,
      orderId: String(orderRecord._id),
      paymentId: razorpay_payment_id,
      amountDisplay,
    });
  } catch (error) {
    console.error("[RAZORPAY VERIFY ERROR]", error);
    return NextResponse.json(
      { error: "Failed to verify Razorpay payment." },
      { status: 500 }
    );
  }
}
