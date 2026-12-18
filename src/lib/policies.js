/*
 * Default text for the Terms & Conditions and Privacy Policy pages (editable from Admin > Policies).
 * SAMPLE TEXT: written for this demo site, not legal advice. Have it reviewed by a legal professional before going live.
 *
 * Body format:  blank line = new paragraph · lines starting with "- " = bullet list · **bold**
 * Tokens:       {{shop_name}}  {{address}}  {{phones}}  {{phone}}
 */
const UPDATED = "2026-12-18T00:00:00.000Z";

export const DEFAULT_POLICIES = {
  terms: {
    title: "Terms & Conditions",
    updatedAt: UPDATED,
    showNotice: true,
    sections: [
      { id: "t1", heading: "About these terms", body: "These Terms and Conditions apply to your use of this website and to any order you place with {{shop_name}} (\"JSS\", \"we\", \"us\"), located at {{address}}.\n\nBy browsing the website, creating an account or placing an order, you agree to these terms. If you do not agree, please do not use the website." },
      { id: "t2", heading: "Using the website", body: "When you use this website you agree to:\n\n- give accurate and complete information\n- use the website only for lawful purposes\n- not interfere with the website or try to access other people's accounts\n\nWe may suspend or close an account that breaks these terms." },
      { id: "t3", heading: "Products, prices and availability", body: "We supply building materials, plumbing, roofing, water tanks, pumps, generators and farm machinery from well-known brands.\n\nProduct photos and descriptions are for guidance; specifications and packaging may vary between batches. Prices are shown in Indian rupees (₹), include applicable taxes unless stated otherwise, and may change without notice. Rates for bulk orders may differ, so please call {{phones}} to confirm.\n\nStock shown on the website is indicative. We may cancel an order if an item is unavailable or a price was shown in error, and we will tell you if that happens." },
      { id: "t4", heading: "Placing an order", body: "Your order is an offer to buy. It becomes a confirmed order only when we accept it, usually by calling you on the mobile number you provide.\n\nWe may contact you to check quantities, delivery location and other details before dispatch." },
      { id: "t5", heading: "Payment", body: "The payment options shown at checkout may include UPI, cards, net banking, cash on delivery (home delivery only) and pay at showroom (pickup only).\n\nFor cash on delivery, please keep the exact amount ready. Online payments are handled by third-party payment providers; we do not store your card or UPI details." },
      { id: "t6", heading: "Delivery and pickup", body: "We deliver within Dahod district. Delivery is free for orders above ₹5,000; a delivery fee applies to smaller orders and is shown at checkout. Delivery time depends on the material, quantity and location, and will be confirmed when we call you.\n\nPlease check the goods when they arrive and tell us straight away about any damage or shortage. Pickup is available from our showroom at {{address}}." },
      { id: "t7", heading: "Cancellations, returns and refunds", body: "- **Cancellation:** you can ask to cancel before the order is dispatched by calling {{phones}}. Once material has been dispatched, loaded or cut to size, cancellation may not be possible.\n- **Returns:** we accept returns only for goods that are defective, damaged in transit or different from what you ordered, if reported within 48 hours of delivery and the goods are unused and in their original packaging.\n- **Not returnable:** cement, chemicals and cut-to-size or custom items, unless they are defective.\n- **Refunds:** approved refunds are made to the original payment method, or in cash at the showroom." },
      { id: "t8", heading: "Your account", body: "You are responsible for keeping your password private and for everything done through your account. Please tell us promptly if you think someone else has used it." },
      { id: "t9", heading: "Brands and intellectual property", body: "Brand names, logos and product images (for example UltraTech, Kamdhenu, Astral, Kothari, Sintex, Honda and Kirloskar) belong to their respective owners.\n\nThe JSS name, logo and the content of this website may not be copied or reused without our permission." },
      { id: "t10", heading: "Warranty", body: "Manufacturer warranties, where available, are provided by the brand and are subject to the brand's own terms. We will help you make a warranty claim for products you bought from us." },
      { id: "t11", heading: "Limits of our responsibility", body: "To the extent the law allows, we are not responsible for indirect or consequential loss arising from the use of this website or from delays outside our control.\n\nNothing in these terms limits any right you have under the Consumer Protection Act, 2019 or any other law that cannot be excluded." },
      { id: "t12", heading: "Governing law", body: "These terms are governed by the laws of India. Courts at Dahod, Gujarat have jurisdiction, subject to any rights you have under consumer protection law." },
      { id: "t13", heading: "Changes to these terms", body: "We may update these terms from time to time. The \"Last updated\" date at the top of this page shows the current version. If you keep using the website after a change, you accept the updated terms." },
      { id: "t14", heading: "Contact us", body: "{{shop_name}}\n{{address}}\nPhone: {{phones}}" },
    ],
  },

  privacy: {
    title: "Privacy Policy",
    updatedAt: UPDATED,
    showNotice: true,
    sections: [
      { id: "p1", heading: "Introduction", body: "{{shop_name}} (\"JSS\", \"we\", \"us\") respects your privacy. This policy explains what personal information we collect, how we use it and the choices you have when you use our website, create an account or place an order." },
      { id: "p2", heading: "Information we collect", body: "- **Account details:** your name, mobile number, email address and password. Passwords are stored only in a scrambled (hashed) form.\n- **Order details:** delivery address, the items you order, delivery method, and your payment method and payment status. We do not store card numbers or UPI IDs.\n- **Enquiries:** details you share when you call us, visit the showroom or contact us.\n- **Technical information:** items saved in your browser (see \"Cookies and browser storage\") and basic information about your device and browser." },
      { id: "p3", heading: "How we use your information", body: "We use your information to:\n\n- process, deliver and support your orders, and contact you about them\n- manage your account and show your order history\n- handle returns, refunds and warranty requests\n- keep the records we need for accounting, tax and legal reasons\n- improve our website, products and service" },
      { id: "p4", heading: "Who we share it with", body: "We do not sell your personal information. We share only what is needed with:\n\n- delivery and transport providers, to deliver your order\n- payment providers, to process online payments\n- professional advisers and authorities, where the law requires it" },
      { id: "p5", heading: "Cookies and browser storage", body: "This website uses your browser's storage (similar to cookies) to remember your shopping cart, your light or dark mode choice, and to keep you logged in if you choose \"Keep me logged in\".\n\nYou can clear this at any time in your browser settings. The website will still work, but you may need to log in again and your cart will be emptied." },
      { id: "p6", heading: "How long we keep information", body: "We keep order and billing records for as long as we need them for business, accounting and legal purposes. Account information is kept until you ask us to delete your account." },
      { id: "p7", heading: "Keeping your information safe", body: "We use reasonable security measures, including storing passwords in hashed form. No online system is completely secure, so please choose a strong password and keep it private." },
      { id: "p8", heading: "Your choices and rights", body: "You can:\n\n- see and correct your details at any time in **My account**\n- ask us to delete your account\n- ask us to stop sending you promotional messages\n\nWhere the Digital Personal Data Protection Act, 2023 applies, you may have further rights, and we will respond as the law requires." },
      { id: "p9", heading: "Children", body: "This website is meant for adults. We do not knowingly collect personal information from children." },
      { id: "p10", heading: "Changes to this policy", body: "We may update this policy from time to time. The \"Last updated\" date at the top of this page shows the current version." },
      { id: "p11", heading: "Contact and complaints", body: "For questions, requests or complaints about your personal information, please contact:\n\n{{shop_name}}\n{{address}}\nPhone: {{phones}}\n\nWe will reply within a reasonable time." },
    ],
  },
};

/** Fill {{tokens}} with the shop's details. */
export function fillTokens(text, shop) {
  return text
    .replaceAll("{{shop_name}}", shop.name)
    .replaceAll("{{address}}", shop.address)
    .replaceAll("{{phones}}", shop.phones.join(" / "))
    .replaceAll("{{phone}}", shop.phones[0]);
}

/** Split a body into blocks: bullet lists ("- " lines) and paragraphs (blank-line separated). */
export function parseBody(text) {
  return text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const lines = b.split("\n");
    return lines.every((l) => /^\s*[-•]\s+/.test(l))
      ? { type: "ul", items: lines.map((l) => l.replace(/^\s*[-•]\s+/, "")) }
      : { type: "p", text: lines.join("\n") };
  });
}

export const formatLongDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
