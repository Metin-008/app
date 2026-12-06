const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onCall, HttpsError, onRequest } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const Stripe = require('stripe');

initializeApp();
const db = getFirestore();

const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
const RESEND_FROM_EMAIL = defineSecret('RESEND_FROM_EMAIL');
const TWILIO_ACCOUNT_SID = defineSecret('TWILIO_ACCOUNT_SID');
const TWILIO_AUTH_TOKEN = defineSecret('TWILIO_AUTH_TOKEN');
const TWILIO_FROM_NUMBER = defineSecret('TWILIO_FROM_NUMBER');
const STRIPE_SECRET_KEY = defineSecret('STRIPE_SECRET_KEY');
const STRIPE_WEBHOOK_SECRET = defineSecret('STRIPE_WEBHOOK_SECRET');

async function sendEmail(to, title, text) {
  if (!to || !RESEND_API_KEY.value()) return { skipped: true };
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY.value()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: RESEND_FROM_EMAIL.value(), to: [to], subject: title, text }),
  });
  if (!response.ok) throw new Error(`E-poçt göndərilmədi: ${response.status}`);
  return response.json();
}

async function sendSms(to, text) {
  if (!to || !TWILIO_ACCOUNT_SID.value() || !TWILIO_AUTH_TOKEN.value() || !TWILIO_FROM_NUMBER.value()) return { skipped: true };
  const body = new URLSearchParams({ To: to, From: TWILIO_FROM_NUMBER.value(), Body: text });
  const auth = Buffer.from(`${TWILIO_ACCOUNT_SID.value()}:${TWILIO_AUTH_TOKEN.value()}`).toString('base64');
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID.value()}/Messages.json`, {
    method: 'POST', headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body,
  });
  if (!response.ok) throw new Error(`SMS göndərilmədi: ${response.status}`);
  return response.json();
}

async function sendPush(tokens, title, text, route) {
  if (!tokens.length) return { skipped: true };
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tokens.map(to => ({ to, sound: 'default', title, body: text, data: { route } }))),
  });
  if (!response.ok) throw new Error(`Push göndərilmədi: ${response.status}`);
  return response.json();
}

exports.deliverNotification = onDocumentCreated({
  document: 'notifications/{notificationId}',
  secrets: [RESEND_API_KEY, RESEND_FROM_EMAIL, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER],
}, async event => {
  const notification = event.data.data();
  const uid = notification.recipientId;
  if (!uid) return;
  const [userSnap, preferenceSnap, tokenSnap, settingsSnap] = await Promise.all([
    db.doc(`users/${uid}`).get(),
    db.doc(`notification_preferences/${uid}`).get(),
    db.collection('push_tokens').where('userId', '==', uid).get(),
    db.doc('system_settings/general').get(),
  ]);
  const user = userSnap.data() || {};
  const preference = { push: true, email: true, sms: false, ...(preferenceSnap.data() || {}) };
  const settings = { pushEnabled: true, emailEnabled: true, smsEnabled: false, ...(settingsSnap.data() || {}) };
  const results = {};
  const attempts = [];
  if (preference.email && settings.emailEnabled) attempts.push(sendEmail(user.email, notification.title, notification.text).then(x => { results.email = x; }));
  if (preference.sms && settings.smsEnabled) attempts.push(sendSms(user.phone, `${notification.title}: ${notification.text}`).then(x => { results.sms = x; }));
  if (preference.push && settings.pushEnabled) attempts.push(sendPush(tokenSnap.docs.map(x => x.data().token).filter(Boolean), notification.title, notification.text, notification.route).then(x => { results.push = x; }));
  const settled = await Promise.allSettled(attempts);
  await event.data.ref.update({ delivery: results, deliveryErrors: settled.filter(x => x.status === 'rejected').map(x => x.reason?.message || 'Xəta'), deliveredAt: FieldValue.serverTimestamp() });
});

exports.createAppointmentReminders = onSchedule({ schedule: 'every 15 minutes', timeZone: 'Asia/Baku' }, async () => {
  const now = Date.now();
  const appointments = await db.collection('appointments').where('status', '==', 'scheduled').get();
  const batch = db.batch();
  let writes = 0;
  for (const item of appointments.docs) {
    const data = item.data();
    if (!data.reminder || !data.patientId || !data.date || !data.startTime) continue;
    const startsAt = Date.parse(`${data.date}T${data.startTime}:00+04:00`);
    for (const [label, target, tolerance] of [['24h', 24 * 3600000, 15 * 60000], ['1h', 3600000, 15 * 60000]]) {
      if (Math.abs((startsAt - now) - target) > tolerance) continue;
      const reminderRef = db.doc(`reminder_jobs/${item.id}_${label}`);
      const existing = await reminderRef.get();
      if (existing.exists) continue;
      const notificationRef = db.collection('notifications').doc();
      batch.set(reminderRef, { appointmentId: item.id, type: label, createdAt: FieldValue.serverTimestamp() });
      batch.set(notificationRef, { recipientId: data.patientId, senderId: 'system', appointmentId: item.id, title: 'Qəbul xatırlatması', text: `${data.doctorName || 'Həkim'} ilə qəbulunuz ${label === '24h' ? '24 saat' : '1 saat'} sonra başlayır.`, type: 'appointment_reminder', route: `/(patient)/appointment/${item.id}`, unread: true, createdAt: new Date().toISOString() });
      writes += 2;
    }
  }
  if (writes) await batch.commit();
});

exports.createPaymentSession = onCall({ secrets: [STRIPE_SECRET_KEY] }, async request => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Giriş tələb olunur.');
  const { appointmentId, successUrl, cancelUrl } = request.data || {};
  const appointmentSnap = await db.doc(`appointments/${appointmentId}`).get();
  if (!appointmentSnap.exists || appointmentSnap.data().patientId !== request.auth.uid) throw new HttpsError('permission-denied', 'Bu qəbul üçün icazə yoxdur.');
  const appointment = appointmentSnap.data();
  const amount = Math.round(Number(appointment.price || appointment.amount || 0) * 100);
  if (amount < 50) throw new HttpsError('failed-precondition', 'Ödəniş məbləği düzgün deyil.');
  const stripe = new Stripe(STRIPE_SECRET_KEY.value());
  const session = await stripe.checkout.sessions.create({
    mode: 'payment', success_url: successUrl, cancel_url: cancelUrl,
    client_reference_id: appointmentId,
    metadata: { appointmentId, patientId: request.auth.uid },
    line_items: [{ quantity: 1, price_data: { currency: 'azn', unit_amount: amount, product_data: { name: `Həkim qəbulu — ${appointment.doctorName || 'Klinika'}` } } }],
  });
  await db.doc(`payment_sessions/${session.id}`).set({ appointmentId, patientId: request.auth.uid, amount: amount / 100, currency: 'AZN', status: 'pending', createdAt: FieldValue.serverTimestamp() });
  return { id: session.id, url: session.url };
});

exports.stripeWebhook = onRequest({ secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET] }, async (request, response) => {
  try {
    const stripe = new Stripe(STRIPE_SECRET_KEY.value());
    const event = stripe.webhooks.constructEvent(request.rawBody, request.headers['stripe-signature'], STRIPE_WEBHOOK_SECRET.value());
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      await db.doc(`payment_sessions/${session.id}`).set({ status: 'paid', paidAt: FieldValue.serverTimestamp(), paymentIntentId: session.payment_intent }, { merge: true });
      if (session.metadata?.appointmentId) await db.doc(`appointments/${session.metadata.appointmentId}`).set({ paymentStatus: 'paid', updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    }
    response.status(200).send('ok');
  } catch (error) {
    response.status(400).send(`Webhook error: ${error.message}`);
  }
});
