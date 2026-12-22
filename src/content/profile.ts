import type { Profile } from "./types";

export const profile: Profile = {
  name: "David Edem Ndanu",
  brand: "Devedem",
  role: "Senior Software Engineer",
  location: { city: "Accra", country: "Ghana" },
  timeZone: "Africa/Accra",
  summary:
    "Senior software engineer based in Ghana who builds enterprise software and digital products, with an interest in how people make sense of the systems they use.",
  email: "davidedemofc@gmail.com",
  phone: { display: "+233 55 176 0788", href: "tel:+233551760788" },
  // cvPath stays unset until a CV without referee contact details is approved.
  headshot: {
    src: "/img/david-edem-ndanu-portrait.webp",
    alt: "David Edem Ndanu, arms crossed, in a black pinstripe shirt",
    width: 1100,
    height: 1100,
  },
  // Add LinkedIn and other profiles here; they feed the Person schema (sameAs).
  social: [{ label: "GitHub", url: "https://github.com/edemking" }],
  motivation: {
    quote: "Don't wait for things to happen, make them happen!",
    author: "Dr. Thomas A. Ndanu",
    relation: "My Dad",
  },
  playlist: [
    "4W0YLd5sr2LpkURkw0PXL2",
    "7qqOrc0Uvpvl5NvoAPRGLE",
    "6fNgeG2m9VSYXl095rxhTz",
    "15MbHCbnGXgfOhoRWJR285",
  ],
};
