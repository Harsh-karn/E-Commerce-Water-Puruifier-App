import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, name, phone, title, message, body: msgBody } = body;
    const finalMsg = message || msgBody || '';

    const results: Record<string, boolean> = {
      emailjs: false,
      textbee: false,
    };

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (serviceId && templateId && publicKey && email) {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: email,
            to_name: name || 'Customer',
            subject: title,
            message: finalMsg,
          },
        }),
      });
      results.emailjs = r.ok;
    }

    const tbKey = process.env.TEXTBEE_API_KEY;
    const tbDevice = process.env.TEXTBEE_DEVICE_ID;
    if (tbKey && tbDevice && phone) {
      const r = await fetch(
        `https://api.textbee.dev/api/v1/gateway/devices/${tbDevice}/sendSMS`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': tbKey,
          },
          body: JSON.stringify({
            recipients: [phone],
            message: `${title}: ${finalMsg}`,
          }),
        }
      );
      results.textbee = r.ok;
    }

    return NextResponse.json({ ok: true, results });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Notify error' },
      { status: 500 }
    );
  }
}
