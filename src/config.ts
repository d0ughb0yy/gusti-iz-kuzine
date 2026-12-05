/**
 * Workshops are hidden from public view until the programme is planned:
 * no header, footer or home mention, no contact topic, noindex, and out of
 * the sitemap. The pages stay built, so /radionice/ still works by direct
 * URL. Flip to `true` to publish every workshop surface at once.
 *
 * The copy shown while hidden lives in `workshopsHidden` in both site JSON
 * files; see docs/development.md → "Hiding the workshops".
 */
export const workshopsVisible = false;

/**
 * Single place for the details you'll swap before launch.
 */
export const site = {
  name: 'Gušti iz Kužine',
  bookingUrl: 'https://www.takeachef.com/en-hr/chef/tin-lu-i',
  // Contact form address. The form posts to Web3Forms, which emails the message.
  contactEmail: 'tin.lucic172@gmail.com',
  // Pop-up reservations. International format, country code, no plus sign.
  // If you clear it, the pop-up reservation button falls back to the contact email.
  whatsapp: {
    number: '385951985369',
  },
  // Public Web3Forms access key. Safe to ship; enable domain restriction in the dashboard.
  web3formsKey: 'ea011cfb-5f48-4381-969b-caf93d576a30',
  // Google Analytics 4. The tag is loaded only after the visitor opts in.
  analytics: {
    measurementId: 'G-7WQJEQ6MFB',
  },
  // Google Search Console HTML-tag verification. Static metadata, no consent needed.
  googleSiteVerification: 'rzp7VigcEEQOEoQY4U-i5hhfRUbUCcleP_-9cUDDX8Y',
  // Used for canonical URLs, sitemap and social cards. Update if the domain changes.
  url: 'https://gusti-iz-kuzine.vercel.app',
  serviceArea: 'Istria, Croatia',
  year: 2026,
};

/** Public ImageKit URL endpoint. Safe to ship, like the Web3Forms key. */
export const imagekitEndpoint = 'https://ik.imagekit.io/oxl5wrbzy';

export const routes = {
  home: { hr: '/', en: '/en/' },
  privateDining: { hr: '/privatno/', en: '/en/private-dining/' },
  popup: { hr: '/popup/', en: '/en/popup/' },
  workshops: { hr: '/radionice/', en: '/en/workshops/' },
  contact: { hr: '/kontakt/', en: '/en/contact/' },
  gallery: { hr: '/galerija/', en: '/en/gallery/' },
  privacy: { hr: '/politika-privatnosti/', en: '/en/privacy-policy/' },
  thanks: { hr: '/hvala/', en: '/en/thank-you/' },
  // Not a navigable page: used so the language switch stays on the 404 pair.
  // Astro emits the Croatian 404 as dist/404.html, so its URL has no slash.
  notFound: { hr: '/404', en: '/en/404/' },
};
