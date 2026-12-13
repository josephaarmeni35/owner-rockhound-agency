// Emails scorecard and contact form submissions to the team inbox through Resend.
// Needs the RESEND_API_KEY environment variable in the Vercel project.
const TO = 'hello@rockhoundcreative.com';
const FROM = 'Rockhound website <forms@rockhoundcreative.com>';
const FORMS = {
  scorecard: { subject: 'New Scorecard Request', fields: { name: 'Name', email: 'Email', business: 'Business name', website: 'Website', social: 'Social media', reason: 'Why they filled this out' } },
  contact: { subject: 'New Contact Form', fields: { first_name: 'First name', last_name: 'Last name', email: 'Email', company: 'Company', location: 'Location', stage: 'Business stage', message: 'Message', referred: 'Referred', referrer_first: 'Referrer first name', referrer_last: 'Referrer last name', heard_from: 'How they heard about us' } }
};

// Email-safe layout: tables and inline styles only. Every submitted value is escaped.
const NAVY = '#1b2a4a', BLUE = '#4682b4';
const LONG = ['message', 'reason']; // shown as a highlighted block
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function layout(form, data, email) {
  const who = data.name || [data.first_name, data.last_name].filter(Boolean).join(' ') || email;
  const org = data.business || data.company || '';
  const keys = Object.keys(form.fields).filter((k) => data[k] && !['name', 'first_name', 'last_name'].includes(k));
  const label = (t) => `<div style="font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#6b7280;margin:0 0 4px">${esc(t)}</div>`;
  const blocks = keys.filter((k) => LONG.includes(k)).map((k) =>
    `<tr><td style="padding:0 32px 24px">${label(form.fields[k])}<div style="background:#eef3f9;border-left:4px solid ${BLUE};border-radius:6px;padding:16px 18px;font-size:16px;line-height:1.55;color:${NAVY};white-space:pre-wrap">${esc(data[k])}</div></td></tr>`).join('');
  const rows = keys.filter((k) => !LONG.includes(k)).map((k) =>
    `<tr><td style="padding:12px 0;border-top:1px solid #e5e7eb">${label(form.fields[k])}<div style="font-size:15px;line-height:1.45;color:${NAVY};word-break:break-word">${esc(data[k])}</div></td></tr>`).join('');
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f3f4f6;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:${NAVY};padding:28px 32px;color:#ffffff">
<img src="https://www.rockhoundcreative.com/logo-white.png" width="190" height="22" alt="ROCKHOUND" style="display:block;border:0;color:#ffffff;font-weight:bold">
<div style="font-size:13px;color:#b8c9e0;margin:18px 0 6px">${esc(form.subject)}</div>
<div style="font-size:26px;font-weight:bold;line-height:1.2">${esc(who)}</div>
${org ? `<div style="font-size:15px;color:#b8c9e0;margin-top:4px">${esc(org)}</div>` : ''}
</td></tr>
<tr><td style="padding:24px 32px"><a href="mailto:${encodeURIComponent(email).replace('%40', '@')}" style="display:inline-block;background:${BLUE};color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;padding:12px 22px;border-radius:999px">Reply to ${esc(data.first_name || who)}</a></td></tr>
${blocks}
<tr><td style="padding:0 32px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
</table></td></tr></table></body></html>`;
}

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
  const data = {};
  Object.keys(form.fields).forEach((k) => { if (clean(body[k])) data[k] = clean(body[k]); });
  const text = Object.keys(data).map((k) => form.fields[k] + ': ' + data[k]).join('\n\n');
  const html = layout(form, data, email);

  if (!process.env.RESEND_API_KEY) return res.status(500).json({ success: false });
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: form.subject, text, html })
    });
    if (!r.ok) { console.error('Resend error', r.status, await r.text()); return res.status(502).json({ success: false }); }
    return res.status(200).json({ success: true });
  } catch (e) {
    console.error('Resend request failed', e.message);
    return res.status(502).json({ success: false });
  }
};
