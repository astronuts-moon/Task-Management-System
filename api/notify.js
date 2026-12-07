import webpush from 'web-push';

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'task-management-system-dd988';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:thevalingam.aravinth@example.com',
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

export default async function handler(req, res) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    return res.status(500).json({ error: 'Missing VAPID keys in Vercel Environment Variables' });
  }

  try {
    // 1. Direct Test Push from App Button
    if (req.method === 'POST' && req.body?.subscription) {
      const payload = JSON.stringify({
        title: req.body.title || '🔔 AIRA Lock-Screen Test',
        body: req.body.body || 'Lock-screen push notifications are active on your Redmi 13!',
        tag: 'aira-test'
      });
      await webpush.sendNotification(req.body.subscription, payload);
      return res.status(200).json({ ok: true, sent: 1 });
    }

    // 2. Scheduled Cron Check (reads Firestore Room & sends alerts)
    const roomId = req.query.room || 'ousl-finance-personal-os';
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/tms_rooms/${roomId}`;
    const docRes = await fetch(firestoreUrl);
    if (!docRes.ok) {
      return res.status(404).json({ error: 'Firestore room not found' });
    }

    const docData = await docRes.json();
    const rawPayload = docData.fields?.payload?.stringValue;
    if (!rawPayload) {
      return res.status(200).json({ ok: true, message: 'Empty room payload' });
    }

    const state = JSON.parse(rawPayload);
    const subscriptions = state.pushSubscriptions || [];
    if (subscriptions.length === 0) {
      return res.status(200).json({ ok: true, message: 'No subscribed devices yet' });
    }

    // Current time in Sri Lanka (UTC+5:30)
    const now = new Date();
    const slTime = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    const dayOfWeek = slTime.getUTCDay(); // 0 = Sun, 6 = Sat
    const hours = slTime.getUTCHours();
    const minutes = slTime.getUTCMinutes();
    const todayStr = slTime.toISOString().split('T')[0];

    const alerts = [];

    // Daily Morning Briefing at 7:30 AM SL Time
    if (hours === 7 && minutes >= 30 && minutes < 40) {
      const pendingCount = (state.todos || []).filter((t) => !t.completed).length;
      alerts.push({
        title: '☀️ AIRA Morning Briefing',
        body: `You have ${pendingCount} pending tasks today across OUSL, Finance & IT Classes.`,
        tag: `morning-${todayStr}`
      });
    }

    // Weekend IT Classes Alerts (Sat/Sun 5:45 PM for Grade 6-7, 6:45 PM for Grade 8-9)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      if (hours === 17 && minutes >= 45 && minutes < 55) {
        alerts.push({
          title: '🎓 Grade 6 & 7 IT Class in 15 Mins',
          body: 'Batch A starts at 6:00 PM. Ready attendance & lesson plan!',
          tag: `it-batch-a-${todayStr}`
        });
      }
      if (hours === 18 && minutes >= 45 && minutes < 55) {
        alerts.push({
          title: '💻 Grade 8 & 9 IT Class in 15 Mins',
          body: 'Batch B starts at 7:00 PM. Check student tasks & marks!',
          tag: `it-batch-b-${todayStr}`
        });
      }
    }

    // Due Today Pending Tasks Alert at 6:00 PM SL Time
    if (hours === 18 && minutes >= 0 && minutes < 10) {
      const dueToday = (state.todos || []).filter((t) => !t.completed && t.dueDate === todayStr);
      if (dueToday.length > 0) {
        alerts.push({
          title: `⏰ ${dueToday.length} Task(s) Due Today`,
          body: dueToday.map((t) => t.title).slice(0, 2).join(' • '),
          tag: `due-${todayStr}`
        });
      }
    }

    if (alerts.length === 0) {
      return res.status(200).json({ ok: true, slTime: slTime.toISOString(), sent: 0 });
    }

    let sentCount = 0;
    for (const alert of alerts) {
      for (const sub of subscriptions) {
        try {
          await webpush.sendNotification(sub, JSON.stringify(alert));
          sentCount++;
        } catch (err) {
          // Ignore expired subscriptions
        }
      }
    }

    return res.status(200).json({ ok: true, sent: sentCount, alerts });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}