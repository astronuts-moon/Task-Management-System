import crypto from 'crypto';

const otpStore = globalThis.__tmsOtpStore || (globalThis.__tmsOtpStore = new Map());

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { username = '', userKey = '', email = '' } = req.body || {};
    const cleanEmail = String(email).trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Valid email address required' });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const challengeId = crypto.randomUUID();
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = Date.now() + 5 * 60 * 1000;

    otpStore.set(challengeId, {
      userKey: String(userKey || username).trim().toLowerCase(),
      email: cleanEmail,
      codeHash,
      expiresAt,
      attempts: 0,
    });

    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.OTP_FROM_EMAIL || 'TMS Vault <onboarding@resend.dev>';

    if (!apiKey) {
      return res.status(500).json({ error: 'RESEND_API_KEY is not configured on Vercel' });
    }

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [cleanEmail],
        subject: 'TMS Password Reset OTP',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 16px;">
            <h2>TMS Password Recovery</h2>
            <p>Hi ${username || 'User'}, your 6-digit OTP is:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; margin: 12px 0;">${code}</div>
            <p>This code expires in 5 minutes.</p>
          </div>
        `,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return res.status(502).json({ error: `Email send failed: ${errText}` });
    }

    return res.status(200).json({ ok: true, challengeId, expiresAt });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Failed to send OTP' });
  }
}
