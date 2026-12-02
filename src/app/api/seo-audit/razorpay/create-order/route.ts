import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import AuditOrder from "@/models/AuditOrder";

interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
  status?: string;
  error?: {
    code?: string;
    description?: string;
  };
}

async function createRazorpayOrder(
  authHeader: string,
  amount: number,
  currency: string,
  receipt: string,
  notes: Record<string, string>
): Promise<{ ok: boolean; status: number; data: RazorpayOrderResponse }> {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency,
      receipt,
      notes,
    }),
  });

  const data = (await res.json()) as RazorpayOrderResponse;
  return { ok: res.ok, status: res.status, data };
}

export async function POST(request: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server yet.", notConfigured: true },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { website, name, email, competitors, targetKeywords, notes, honeypot, currency } = body;

    if (honeypot) {
      return NextResponse.json({ success: true, ignored: true }, { status: 200 });
    }

    if (!website || !name || !email) {
      return NextResponse.json(
        { error: "Please provide your website URL, name, and email address." },
        { status: 400 }
      );
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      request.headers.get("cf-connecting-ip")?.trim() ||
      "127.0.0.1";

    const requestedCurrency = typeof currency === "string" ? currency.toUpperCase() : "";
    const preferredCurrency = (
      requestedCurrency === "INR" || requestedCurrency === "USD"
        ? requestedCurrency
        : process.env.RAZORPAY_CURRENCY || "USD"
    ).toUpperCase();
    const usdAmountCents = 1500; // $15.00 USD
    const inrAmountPaise = Number(process.env.RAZORPAY_INR_AMOUNT_PAISE || 129900); // ₹1,299.00 INR

    let targetCurrency = preferredCurrency === "INR" ? "INR" : "USD";
    let targetAmount = targetCurrency === "INR" ? inrAmountPaise : usdAmountCents;

    await connectDB();
    const orderRecord = await AuditOrder.create({
      website: String(website).trim(),
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      competitors: competitors ? String(competitors).trim() : "",
      targetKeywords: targetKeywords ? String(targetKeywords).trim() : "",
      notes: notes ? String(notes).trim() : "",
      price: targetCurrency === "INR" ? Math.round(targetAmount / 100) : 15,
      currency: targetCurrency,
      status: "pending",
      paymentProvider: "razorpay",
      paymentStatus: "pending",
      ipAddress: ip,
    });

    const receipt = `audit_${String(orderRecord._id).slice(-20)}`;
    const authHeader = btoa(`${keyId}:${keySecret}`);
    const orderNotes = {
      orderId: String(orderRecord._id),
      website: String(website).trim().slice(0, 200),
      email: String(email).trim().toLowerCase(),
    };

    let rzpRes = await createRazorpayOrder(
      authHeader,
      targetAmount,
      targetCurrency,
      receipt,
      orderNotes
    );

    // If USD is not enabled on the merchant account yet, transparently fall back to INR
    if (!rzpRes.ok && targetCurrency === "USD") {
      const errMsg = (rzpRes.data?.error?.description || "").toLowerCase();
      if (errMsg.includes("currency") || errMsg.includes("international") || rzpRes.status === 400) {
        targetCurrency = "INR";
        targetAmount = inrAmountPaise;
        rzpRes = await createRazorpayOrder(
          authHeader,
          targetAmount,
          targetCurrency,
          receipt,
          orderNotes
        );
      }
    }

    if (!rzpRes.ok || !rzpRes.data?.id) {
      console.error("[RAZORPAY CREATE ORDER ERROR]", rzpRes.data);
      return NextResponse.json(
        {
          error:
            rzpRes.data?.error?.description ||
            "Unable to initialize Razorpay checkout. Please try again.",
        },
        { status: 502 }
      );
    }

    orderRecord.razorpayOrderId = rzpRes.data.id;
    orderRecord.price = Math.round(rzpRes.data.amount / 100);
    orderRecord.currency = rzpRes.data.currency;
    await orderRecord.save();

    return NextResponse.json({
      success: true,
      keyId,
      orderId: String(orderRecord._id),
      razorpayOrderId: rzpRes.data.id,
      amount: rzpRes.data.amount,
      currency: rzpRes.data.currency,
    });
  } catch (error) {
    console.error("[RAZORPAY CREATE ORDER EXCEPTION]", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while creating your payment order." },
      { status: 500 }
    );
  }
}
