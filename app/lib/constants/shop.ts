import {SITE} from '~/lib/config/site';

export interface ShopInfo {
  name: string;
  address: string;
  phone: string;
  whatsapp: string;
  whatsappUrl: string;
  email: string;
  businessHours: string;
  appointmentNote: string;
  socialMedia: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
}

export const SHOP_INFO: ShopInfo = {
  name: SITE.name,
  address: SITE.contact.address,
  phone: SITE.contact.phone,
  whatsapp: SITE.contact.whatsapp,
  whatsappUrl: SITE.contact.whatsappUrl,
  email: SITE.contact.email,
  businessHours: SITE.contact.businessHours,
  appointmentNote: SITE.contact.appointmentNote,
  socialMedia: {
    facebook: SITE.social.facebook,
    instagram: SITE.social.instagram,
    tiktok: SITE.social.tiktok,
  },
} as const;
