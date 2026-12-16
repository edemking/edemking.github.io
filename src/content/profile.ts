import type { Profile } from "./types";

export const profile: Profile = {
  name: "David Edem Ndanu",
  brand: "Devedem",
  role: "Senior Software Engineer",
  location: { city: "Accra", country: "Ghana" },
  timeZone: "Africa/Accra",
  summary:
    "Software engineer based in Accra, Ghana, focused on crafting digital solutions and seamless user experiences.",
  email: "davidedemofc@gmail.com",
  phone: { display: "+233 55 176 0788", href: "tel:+233551760788" },
  cvPath: "/David-Edem-Ndanu-CV.pdf",
  headshot: {
    src: "/DAVID-EDEM-NDANU.webp",
    alt: "Portrait of David Edem Ndanu",
    width: 560,
    height: 617,
  },
  // Add LinkedIn and other profiles here; they feed the Person schema (sameAs).
  social: [{ label: "GitHub", url: "https://github.com/edemking" }],
  motivation: {
    quote: "Don't wait for things to happen, make them happen!",
    author: "Dr. Thomas A. Ndanu",
    relation: "My Dad",
  },
  playlist: ["2twcZTB1udOEzDCPpTiOju", "6dSUujR460zx2N7868TuBI"],
};
