import { getSeoAuditOrderEmail } from "@/lib/emailTemplates";

interface AuditNotificationInput {
  orderId: string;
  website: string;
  name: string;
  email: string;
  competitors?: string;
  targetKeywords?: string;
  notes?: string;
  ip: string;
  userAgent: string;
  requestOrigin: string;
  referer: string;
  isPaid: boolean;
  paymentId?: string;
  amountDisplay: string;
}

/**
 * Dispatches admin alert email, customer confirmation email, and Google Sheets lead sync.
 */
export async function sendSeoAuditNotifications(input: AuditNotificationInput): Promise<void> {
  const {
    orderId,
    website,
    name,
    email,
    competitors,
    targetKeywords,
    notes,
    ip,
    userAgent,
    requestOrigin,
    referer,
    isPaid,
    paymentId,
    amountDisplay,
  } = input;

  const serviceId = process.env.EMAILJS_SERVICE_ID || "service_vyo6d5t";
  const templateId = process.env.EMAILJS_TEMPLATE_ID || "template_oxwiq1r";
  const publicKey = process.env.EMAILJS_PUBLIC_KEY || "55VneOagkBBvVQDN0";
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  const emailHeaders = {
    "Content-Type": "application/json",
    "User-Agent": userAgent,
    Origin: requestOrigin,
    Referer: referer,
  };

  // 1. Admin & Customer EmailJS notifications
  try {
    const adminSubject = isPaid
      ? `✅ PAID SEO Audit Order (${amountDisplay}): ${website} (${name})`
      : `🚀 New $15 SEO Audit Order: ${website} (${name})`;

    const adminPayload = {
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: privateKey,
      template_params: {
        to_email: "shariksr7@gmail.com",
        subject: adminSubject,
        from_name: `${name} (${isPaid ? "PAID SEO Audit" : "$15 SEO Audit Request"})`,
        name,
        from_email: email,
        email,
        website,
        message:
          `${isPaid ? "PAID SEO AUDIT ORDER CONFIRMED" : "NEW $15 SEO AUDIT ORDER RECEIVED"}:\n\n` +
          `Website: ${website}\n` +
          `Client Name: ${name}\n` +
          `Email: ${email}\n` +
          `Competitors: ${competitors || "None specified"}\n` +
          `Target Keywords: ${targetKeywords || "None specified"}\n` +
          `Notes: ${notes || "None"}\n` +
          `Order ID: ${orderId}\n` +
          `Payment Status: ${isPaid ? `PAID (${amountDisplay})` : "Pending"}\n` +
          (paymentId ? `Razorpay Payment ID: ${paymentId}\n` : "") +
          `IP Address: ${ip}`,
        ip_address: ip,
        ip,
        client_ip: ip,
        user_ip: ip,
      },
    };

    await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: emailHeaders,
      body: JSON.stringify(adminPayload),
    });

    const firstName = (name || "").trim().split(" ")[0] || "there";
    const customerAutoReplyMessage = getSeoAuditOrderEmail({
      firstName,
      website,
      orderId,
      targetKeywords,
      competitors,
      isPaid,
      paymentId,
      amountDisplay,
    });

    const customerPayload = {
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: privateKey,
      template_params: {
        to_email: email.trim(),
        subject: isPaid
          ? `Payment Confirmed: SEO Audit for ${website}`
          : `Order Pending: $15 Technical & Backlink SEO Audit for ${website}`,
        from_name: "Sharik Rasool",
        name: "Sharik Rasool",
        sender_name: "Sharik Rasool",
        from_email: "hello@sharikrasool.com",
        reply_to: "shariksr7@gmail.com",
        message: customerAutoReplyMessage,
      },
    };

    await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: emailHeaders,
      body: JSON.stringify(customerPayload),
    });
  } catch (emailErr) {
    console.warn("[SEO AUDIT NOTIFICATIONS] EmailJS warning:", emailErr);
  }

  // 2. Google Sheets Webhook
  const sheetsWebhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (sheetsWebhookUrl) {
    try {
      await fetch(sheetsWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          type: isPaid ? `SEO Audit Order PAID (${amountDisplay})` : "SEO Audit Order ($15)",
          name,
          email,
          website,
          company: competitors ? `Competitors: ${competitors}` : "",
          message: `Target Keywords: ${targetKeywords || "N/A"} | Notes: ${notes || "N/A"} | Amount: ${amountDisplay}${paymentId ? ` | Payment ID: ${paymentId}` : ""}`,
          ip_address: ip,
        }),
      });
    } catch (sheetErr) {
      console.warn("[SEO AUDIT NOTIFICATIONS] Google Sheets webhook warning:", sheetErr);
    }
  }
}
