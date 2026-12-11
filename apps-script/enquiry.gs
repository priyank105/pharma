/**
 * AriVeya Global — website enquiry mailer (Google Apps Script web app).
 *
 * The static site (GitHub Pages) POSTs the enquiry form here; this script emails it
 * to the team from the Google account that deploys it. No passwords are stored.
 *
 * Setup: see apps-script/README.md.
 */

// Where enquiries are delivered.
const TO = 'info@ariveyaglobal.in';

// A copy of every enquiry also goes here, so nothing is lost if the main mailbox's
// spam filter holds a message. Leave empty to send only to TO.
const COPY_TO = 'ariveyaglobal@gmail.com';

// Shown when the web app URL is opened in a browser: confirms which code is deployed.
const VERSION = '2026-12-11';

// Optional: ID of a Google Sheet to keep a log of every enquiry (the long id in the
// sheet's URL). Leave empty to skip logging.
const SHEET_ID = '';

// Safety limits (protect the daily Gmail quota from spam bursts).
const MAX_PER_HOUR = 30;          // across all visitors
const SAME_EMAIL_COOLDOWN_S = 60; // one enquiry per email address per minute

const FIELDS = [
  ['product', 'Product requirement', 120, true],
  ['quantity', 'Quantity requirement', 120, true],
  ['destination', 'Destination country', 120, true],
  ['packaging', 'Packaging preference', 120, false],
  ['details', 'Product specifications', 1500, false],
  ['name', 'Full name', 100, true],
  ['email', 'Email', 160, true],
  ['phone', 'Phone', 40, false],
  ['company', 'Company', 120, false],
];

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Honeypot: real visitors never see or fill this field.
    if (p.website) return json_({ ok: true });

    const data = {};
    for (const [key, label, max, required] of FIELDS) {
      const value = String(p[key] || '').trim().slice(0, max);
      if (required && !value) return json_({ ok: false, error: 'missing:' + key });
      data[key] = value;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
      return json_({ ok: false, error: 'invalid:email' });
    }

    const cache = CacheService.getScriptCache();
    const emailKey = 'e:' + data.email.toLowerCase();
    if (cache.get(emailKey)) return json_({ ok: false, error: 'too_soon' });
    const hourKey = 'h:' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
    const count = Number(cache.get(hourKey) || 0);
    if (count >= MAX_PER_HOUR || MailApp.getRemainingDailyQuota() < 1) {
      return json_({ ok: false, error: 'busy' });
    }

    const rows = FIELDS.map(([key, label]) => [label, data[key] || '—']);
    const text = rows.map(([label, value]) => label + ': ' + value).join('\n');
    const html =
      '<h2 style="font-family:Georgia,serif;color:#0f5a2e;margin:0 0 12px">New website enquiry</h2>' +
      '<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">' +
      rows.map(([label, value]) =>
        '<tr><td style="color:#56665b;vertical-align:top;white-space:nowrap"><b>' + esc_(label) +
        '</b></td><td style="white-space:pre-wrap">' + esc_(value) + '</td></tr>').join('') +
      '</table><p style="font-family:Arial,sans-serif;font-size:12px;color:#888">Reply to this email to answer the buyer directly.</p>';

    MailApp.sendEmail({
      to: TO,
      ...(COPY_TO ? { cc: COPY_TO } : {}),
      replyTo: data.email,
      name: 'AriVeya Global Website',
      subject: 'Website enquiry: ' + data.product + ' — ' + data.name +
        (data.company ? ' (' + data.company + ')' : ''),
      body: 'New website enquiry\n\n' + text,
      htmlBody: html,
    });

    cache.put(emailKey, '1', SAME_EMAIL_COOLDOWN_S);
    cache.put(hourKey, String(count + 1), 3600);

    if (SHEET_ID) {
      const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
      if (sheet.getLastRow() === 0) sheet.appendRow(['Received'].concat(FIELDS.map((f) => f[1])));
      sheet.appendRow([new Date()].concat(FIELDS.map(([key]) => data[key])));
    }

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

// Visiting the web app URL in a browser shows this, which confirms the deployment works.
function doGet() {
  return json_({ ok: true, service: 'AriVeya enquiry mailer', version: VERSION });
}

// Run this once from the editor to grant permission and send yourself a test email.
function testSend() {
  // Makes Google show the permission screen again if any permission (e.g. sending email) is missing.
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const result = doPost({ parameter: {
    product: 'Turmeric', quantity: 'Test — 1 x 20ft container', destination: 'Test country',
    name: 'Setup test', email: Session.getActiveUser().getEmail() || 'test@example.com',
    details: 'This is a test sent from the Apps Script editor.',
  } });
  console.log(result.getContent());
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
