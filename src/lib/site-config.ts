export const siteConfig = {
  brand: {
    name: "BHARATHI TRADERS",
    confirmed: false,
  },
  logo: {
    src: null,
    alt: "BHARATHI TRADERS",
  },
  description:
    "Clear information about weekly and monthly chit plans and public application submissions.",
  contact: {
    confirmed: true,
    phone: "8122116633",
    email: "bharathyp@zohomail.in",
    address: "Karur",
    businessHours: "10 AM – 6 PM",
  },
  socialLinks: [],
} as const;

export function getConfirmedContactDetails() {
  if (!siteConfig.contact.confirmed) {
    return {};
  }

  const getValue = (value: string) => {
    const trimmedValue = value.trim();
    return trimmedValue && !/^\[.*\]$/.test(trimmedValue)
      ? trimmedValue
      : undefined;
  };

  const phone = getValue(siteConfig.contact.phone);
  const email = getValue(siteConfig.contact.email);
  const address = getValue(siteConfig.contact.address);
  const businessHours = getValue(siteConfig.contact.businessHours);

  return {
    ...(phone ? { phone } : {}),
    ...(email ? { email } : {}),
    ...(address ? { address } : {}),
    ...(businessHours ? { businessHours } : {}),
  };
}
