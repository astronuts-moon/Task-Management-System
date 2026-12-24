import crypto from 'crypto';

const otpStore = globalThis.__tmsOtpStore || (globalThis.__tmsOtpStore = new Map());

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { challengeId = '', code = '' } = req.body || {};
    const record = otpStore.get(challengeId);

    if (!record) {
      return res.status(400).json({ verified: false, error: 'Invalid or expired OTP session' });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(challengeId);
      return res.status(400).json({ verified: false, error: 'OTP expired (5 minutes limit)' });
    }

    if (record.attempts >= 5) {
      otpStore.delete(challengeId);
      return res.status(429).json({ verified: false, error: 'Too many attempts. Request a new OTP' });
    }

    const codeHash = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
    if (codeHash !== record.codeHash) {
      record.attempts += 1;
      return res.status(400).json({ verified: false, error: 'Wrong OTP code' });
    }

    otpStore.delete(challengeId);
    return res.status(200).json({ verified: true });
  } catch (err) {
    return res.status(500).json({ verified: false, error: err?.message || 'Verification failed' });
  }
}
