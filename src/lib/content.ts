import hr from '../data/site/hr.json';
import en from '../data/site/en.json';
import images from '../data/images.json';
import gallery from '../data/gallery.json';
import { imagekitEndpoint, routes, site, workshopsVisible } from '../config';
import { srcsetFor } from './responsive';

export type Lang = 'hr' | 'en';
export type SiteContent = typeof hr;
export type CurrentPage = keyof typeof routes;

type ImageEntry = {
  src: string;
  full: string;
  width: number;
  height: number;
  alt: { hr: string; en: string };
  srcset?: string;
};

const imageMap = images as Record<string, ImageEntry>;

export function getContent(lang: Lang): SiteContent {
  const content = lang === 'hr' ? hr : en;
  if (workshopsVisible) return content;

  // While workshops are hidden, swap the copy that would otherwise mention
  // them and drop the matching contact topic. The workshop pages themselves
  // keep their own copy and stay reachable by direct URL.
  const hidden = content.workshopsHidden;
  return {
    ...content,
    meta: {
      ...content.meta,
      title: hidden.metaTitle,
      description: hidden.metaDescription,
    },
    hero: { ...content.hero, lead: hidden.heroLead },
    formats: {
      ...content.formats,
      title: hidden.formatsTitle,
      lead: hidden.formatsLead,
    },
    contact: {
      ...content.contact,
      lead: hidden.contactLead,
      topics: {
        ...content.contact.topics,
        options: content.contact.topics.options.filter(
          (option) => option !== content.nav.workshops,
        ),
      },
    },
    contactPage: {
      ...content.contactPage,
      metaDescription: hidden.contactMetaDescription,
    },
    footer: { ...content.footer, areaText: hidden.footerAreaText },
  };
}

/**
 * True when a public WhatsApp number is configured. The pop-up page uses it
 * to choose the reservation link and the new-tab cue.
 */
export function hasWhatsapp(): boolean {
  return site.whatsapp.number.replace(/\D/g, '').length > 0;
}

/**
 * Reservation link for a pop-up seat. WhatsApp when a number is configured,
 * otherwise a prefilled email so the button still works during setup.
 */
export function reservationHref(message: string, subject: string): string {
  const number = site.whatsapp.number.replace(/\D/g, '');
  if (number) {
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }
  return `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

export function getImage(key: string): ImageEntry {
  const image = imageMap[key];
  return { ...image, srcset: srcsetFor(image, imagekitEndpoint) };
}

export function getGallery(lang: Lang) {
  return gallery.items.map((item) => {
    const image = imageMap[item.image];

    if (!image) {
      throw new Error(`Unknown image key in gallery.json: ${item.image}`);
    }

    return {
      imageKey: item.image,
      src: image.src,
      full: image.full,
      width: image.width,
      height: image.height,
      alt: image.alt[lang],
      caption: item.caption[lang],
      srcset: srcsetFor(image, imagekitEndpoint),
    };
  });
}
