const countryCode = "91";
const phoneNumber = "9311086292";
const address = "Maa Kamakhya Temple, Nilachal Hill, Kamakhya, Guwahati, Assam - 781010, India";

export const storeContact = {
  phone: `+${countryCode} ${phoneNumber}`,
  telHref: `tel:+${countryCode}${phoneNumber}`,
  whatsappUrl: `https://wa.me/${countryCode}${phoneNumber}`,
  address,
  mapUrl: `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`,
};

export function supportWhatsAppUrl(message) {
  return `${storeContact.whatsappUrl}?text=${encodeURIComponent(message)}`;
}
