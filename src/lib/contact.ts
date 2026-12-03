export const CONTACT = {
  email: "melodyweddingcards27@gmail.com",
  phoneDisplay: "+91 73773 95337",
  phoneTel: "+917377395337",
  addressLines: ["31/17 Sundaram Street", "Purasaiwalkam", "Chennai - 600007"],
} as const;

export const CONTACT_ADDRESS = CONTACT.addressLines.join(", ");

export const CONTACT_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  CONTACT_ADDRESS,
)}`;
