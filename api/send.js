// Emails scorecard and contact form submissions to the team inbox through Resend.
// Needs the RESEND_API_KEY environment variable in the Vercel project.
const TO = 'hello@rockhoundcreative.com';
const FROM = 'Rockhound website <forms@rockhoundcreative.com>';
const FORMS = {
  scorecard: { subject: 'New scorecard request', fields: { name: 'Name', email: 'Email', business: 'Business name', website: 'Website', social: 'Social media', reason: 'Why they filled this out' } },
  contact: { subject: 'New contact form message', fields: { first_name: 'First name', last_name: 'Last name', email: 'Email', company: 'Company', location: 'Location', stage: 'Business stage', message: 'Message', referred: 'Referred', referrer_first: 'Referrer first name', referrer_last: 'Referrer last name', heard_from: 'How they heard about us' } }
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ success: false });
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch (e) { body = null; }
  const form = body && Object.prototype.hasOwnProperty.call(FORMS, body.form) && FORMS[body.form];
  if (!form) return res.status(400).json({ success: false });
  if (body.company_url) return res.status(200).json({ success: true }); // spam trap

  const clean = (v) => String(v == null ? '' : v).trim().slice(0, 5000);
  const email = clean(body.email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ success: false });
  const text = Object.keys(form.fields)
    .filter((k) => clean(body[k]))
    .map((k) => form.fields[k] + ': ' + clean(body[k]))
    .join('\n\n');

  if (!process.env.RESEND_API_KEY) return res.status(500).json({ success: false });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: form.subject, text })
    });
    if (!r.ok) { console.error('Resend error', r.status, await r.text()); return res.status(502).json({ success: false }); }
    return res.status(200).json({ success: true });
  } catch (e) {
    console.error('Resend request failed', e.message);
    return res.status(502).json({ success: false });
  }
};
