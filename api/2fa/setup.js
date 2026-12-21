import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)),
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing Firebase token' });

    const decoded = await admin.auth().verifyIdToken(token);
    const secret = authenticator.generateSecret();
    const label = decoded.email || decoded.uid;
    const otpauthUrl = authenticator.keyuri(label, 'TMS Vault', secret);
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl);

    await admin
      .firestore()
      .doc(`users/${decoded.uid}`)
      .set(
        {
          totpPendingSecret: secret,
          totpUpdatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

    return res.status(200).json({ otpauthUrl, qrDataUrl });
  } catch (err) {
    return res.status(401).json({ error: 'Auth verification failed' });
  }
}
