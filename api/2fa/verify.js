import crypto from 'crypto';
import { authenticator } from 'otplib';
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)),
  });
}

function signSession(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing Firebase token' });

    const decoded = await admin.auth().verifyIdToken(token);
    const { code } = req.body || {};
    if (!code) return res.status(400).json({ error: '6-digit code required' });

    const userSnap = await admin.firestore().doc(`users/${decoded.uid}`).get();
    const userData = userSnap.data() || {};
    const secret = userData.totpSecret || userData.totpPendingSecret;
    if (!secret) return res.status(400).json({ error: '2FA not initialized' });

    const isValid = authenticator.check(String(code).trim(), secret);
    if (!isValid) return res.status(401).json({ error: 'Invalid 2FA code' });

    if (!userData.totpSecret && userData.totpPendingSecret) {
      await admin
        .firestore()
        .doc(`users/${decoded.uid}`)
        .set(
          {
            totpSecret: userData.totpPendingSecret,
            totpPendingSecret: admin.firestore.FieldValue.delete(),
            totpEnabled: true,
          },
          { merge: true }
        );
    }

    const exp = Date.now() + 12 * 60 * 60 * 1000;
    const payloadB64 = Buffer.from(JSON.stringify({ uid: decoded.uid, exp })).toString('base64url');
    const sig = signSession(payloadB64, process.env.TOTP_COOKIE_SECRET);

    res.setHeader(
      'Set-Cookie',
      `tms_2fa=${payloadB64}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200`
    );

    return res.status(200).json({ verified: true, totpEnabled: true });
  } catch (err) {
    return res.status(401).json({ error: '2FA verification failed' });
  }
}
