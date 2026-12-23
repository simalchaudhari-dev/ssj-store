/*
 * One premium, email-safe layout for every email the store sends (tables + inline styles, because mail apps
 * ignore <style> blocks and flexbox). Build any email with renderEmail({...}); it returns { html, text }.
 *
 *   preheader  grey preview line shown next to the subject in the inbox
 *   title      big heading
 *   paragraphs array of strings shown above the code / button
 *   code       optional one-time code, shown in a highlighted box
 *   button     optional { label, url }
 *   after      array of strings shown below (small print above the footer)
 *   details    optional [{ label, value }] rows, e.g. order summary
 *
 * APP_URL (e.g. https://jss.example.com) makes the logo and links work. Without it a text wordmark is used,
 * because mail apps cannot load images from localhost.
 */
const BRAND = { name: "Joravarmal Surajmal & Son's", short: "JSS", tagline: "Building Material & Agriculture", address: "Jhalod Road, Limkheda, Dist. Dahod", phones: "89806 60000 | 94849 70000" };
const C = { brand: "#0e7c86", dark: "#0a5b63", navy: "#13293d", gold: "#f5b50a", ink: "#334155", mute: "#64748b", line: "#e2e8f0", bg: "#eef1f3" };
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const appUrl = () => (process.env.APP_URL || "").replace(/\/$/, "");
const isPublicUrl = (u) => /^https:\/\//.test(u) && !/localhost|127\.0\.0\.1/.test(u);

function logoBlock() {
  const base = appUrl();
  if (isPublicUrl(base)) {
    return `<img src="${esc(base)}/images/logo.jpg" alt="${esc(BRAND.short)}" height="48" style="display:block;height:48px;width:auto;border:0;border-radius:8px;background:#ffffff;padding:4px">`;
  }
  return `<span style="display:inline-block;background:#ffffff;color:${C.brand};font:800 22px ${FONT};letter-spacing:1px;padding:8px 14px;border-radius:8px">${esc(BRAND.short)}</span>`;
}

const p = (t, extra = "") => `<p style="margin:0 0 16px;font:400 15px/1.65 ${FONT};color:${C.ink};${extra}">${t}</p>`;

export function renderEmail({ preheader = "", title, paragraphs = [], code, button, after = [], details = [] }) {
  const codeBlock = code
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 22px"><tr><td align="center" style="background:#f0f9fa;border:1px solid #cfe7ea;border-radius:12px;padding:20px 12px">
<div style="font:600 12px ${FONT};letter-spacing:2px;text-transform:uppercase;color:${C.mute};margin-bottom:8px">Your one-time code</div>
<div style="font:800 38px/1 'Courier New',Consolas,monospace;letter-spacing:12px;color:${C.dark};padding-left:12px">${esc(code)}</div></td></tr></table>`
    : "";
  const buttonBlock = button
    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:6px 0 22px"><tr><td style="border-radius:10px;background:${C.brand}"><a href="${esc(button.url)}" style="display:inline-block;padding:13px 28px;font:700 15px ${FONT};color:#ffffff;text-decoration:none;border-radius:10px">${esc(button.label)}</a></td></tr></table>`
    : "";
  const detailsBlock = details.length
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:4px 0 20px;border:1px solid ${C.line};border-radius:10px">${details.map((d, i) => `<tr><td style="padding:10px 14px;font:400 14px ${FONT};color:${C.mute};${i ? `border-top:1px solid ${C.line};` : ""}">${esc(d.label)}</td><td align="right" style="padding:10px 14px;font:600 14px ${FONT};color:${C.navy};${i ? `border-top:1px solid ${C.line};` : ""}">${esc(d.value)}</td></tr>`).join("")}</table>`
    : "";

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${C.bg}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 18px rgba(19,41,61,.10)">
<tr><td style="background:${C.navy};background-image:linear-gradient(135deg,${C.dark},${C.navy});padding:26px 32px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td valign="middle">${logoBlock()}</td>
<td valign="middle" align="right" style="font:600 13px/1.4 ${FONT};color:#d6e4ea">${esc(BRAND.name)}<br><span style="font-weight:400;color:#9fb8c4">${esc(BRAND.tagline)}</span></td></tr></table></td></tr>
<tr><td style="height:4px;background:${C.gold};line-height:4px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:34px 32px 10px">
<h1 style="margin:0 0 18px;font:800 24px/1.3 ${FONT};color:${C.navy}">${esc(title)}</h1>
${paragraphs.map((t) => p(t)).join("")}${codeBlock}${detailsBlock}${buttonBlock}
${after.map((t) => p(t, `font-size:13px;color:${C.mute};`)).join("")}
</td></tr>
<tr><td style="padding:6px 32px 30px"><div style="border-top:1px solid ${C.line};padding-top:18px;font:400 12.5px/1.6 ${FONT};color:${C.mute}">
<b style="color:${C.navy}">${esc(BRAND.name)}</b><br>${esc(BRAND.address)}<br>${esc(BRAND.phones)}<br>
<span style="color:#94a3b8">You received this email because of an action on our website. If this was not you, you can safely ignore it.</span></div></td></tr>
</table></td></tr></table></body></html>`;

  const text = [title, "", ...paragraphs, ...(code ? ["", `Your one-time code: ${code}`] : []), ...details.map((d) => `${d.label}: ${d.value}`), ...(button ? ["", `${button.label}: ${button.url}`] : []), "", ...after, "", `${BRAND.name}`, BRAND.address, BRAND.phones].join("\n");
  return { html, text };
}
