import { useQuery } from '@tanstack/react-query';
import { getPublicSettings } from '../services/settingsApi';
import { storeContact } from '../config/storeContact';

const env = import.meta.env;
const pick = (...vals) => vals.find((v) => typeof v === 'string' && v.trim()) || '';

/**
 * Store identity for policy pages, footer and contact. MantraVanni's published phone and address
 * are shared with the header and order support links. Other details use the public tenant settings.
 */
export default function useStoreProfile() {
  const { data: s, isLoading } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });
  const c = s?.contact || s?.storeContact || {};
  const social = s?.socialLinks || s?.social || c.social || {};

  return {
    isLoading,
    settings: s,
    name: pick(s?.storeName, env.VITE_STORE_NAME, 'MantraVanni'),
    supportEmail: pick(c.email, c.supportEmail, s?.supportEmail, s?.contactEmail, env.VITE_STORE_SUPPORT_EMAIL),
    supportPhone: storeContact.phone,
    supportPhoneHref: storeContact.telHref,
    address: storeContact.address,
    legalName: pick(s?.legalName, c.legalName, env.VITE_STORE_LEGAL_NAME),
    social: {
      instagram: pick(social.instagram, env.VITE_SOCIAL_INSTAGRAM),
      facebook: pick(social.facebook, env.VITE_SOCIAL_FACEBOOK),
      youtube: pick(social.youtube, env.VITE_SOCIAL_YOUTUBE),
      whatsapp: storeContact.whatsappUrl,
    },
  };
}
