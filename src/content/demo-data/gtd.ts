/** Fictional development for the GTD simulator. */
export type OfferMode = "buy" | "rent" | "lease";

export type DemoUnit = {
  /** Stable ID: the same in the list and on the plan. */
  id: string;
  type: string;
  bedrooms: number;
  /** Position on the 6 x 2 plan grid. */
  row: number;
  col: number;
  offers: Partial<{
    buy: { price: number };
    rent: { perMonth: number; minimumMonths: number; upfrontMonths: number };
    lease: { years: number; upfront: number; renewal: string };
  }>;
};

export const gtdDemo = {
  development: "Palm Ridge Estate",
  developer: "Harbourline Homes",
  location: "Fictional location near Accra",
  currency: "GH₵",
  units: [
    { id: "A1", type: "Townhouse", bedrooms: 2, row: 0, col: 0, offers: { buy: { price: 900000 }, rent: { perMonth: 6000, minimumMonths: 12, upfrontMonths: 6 } } },
    { id: "A2", type: "Townhouse", bedrooms: 2, row: 0, col: 1, offers: { buy: { price: 900000 } } },
    { id: "A3", type: "Townhouse", bedrooms: 3, row: 0, col: 2, offers: { buy: { price: 1200000 }, lease: { years: 5, upfront: 300000, renewal: "Renewable once, terms to be agreed" } } },
    { id: "A4", type: "Detached house", bedrooms: 3, row: 0, col: 3, offers: { rent: { perMonth: 9000, minimumMonths: 12, upfrontMonths: 12 } } },
    { id: "A5", type: "Detached house", bedrooms: 4, row: 0, col: 4, offers: { buy: { price: 1800000 }, rent: { perMonth: 12000, minimumMonths: 24, upfrontMonths: 12 } } },
    { id: "A6", type: "Detached house", bedrooms: 4, row: 0, col: 5, offers: { lease: { years: 10, upfront: 600000, renewal: "Renewal terms not disclosed" } } },
    { id: "B1", type: "Serviced plot", bedrooms: 0, row: 1, col: 0, offers: { buy: { price: 300000 }, lease: { years: 50, upfront: 250000, renewal: "Renewable at end of term" } } },
    { id: "B2", type: "Serviced plot", bedrooms: 0, row: 1, col: 1, offers: { buy: { price: 300000 } } },
    { id: "B3", type: "Apartment", bedrooms: 1, row: 1, col: 2, offers: { rent: { perMonth: 3500, minimumMonths: 12, upfrontMonths: 6 } } },
    { id: "B4", type: "Apartment", bedrooms: 2, row: 1, col: 3, offers: { buy: { price: 650000 }, rent: { perMonth: 5000, minimumMonths: 12, upfrontMonths: 6 } } },
    { id: "B5", type: "Apartment", bedrooms: 2, row: 1, col: 4, offers: { rent: { perMonth: 5000, minimumMonths: 6, upfrontMonths: 3 } } },
    { id: "B6", type: "Corner plot", bedrooms: 0, row: 1, col: 5, offers: { buy: { price: 400000 } } },
  ] satisfies DemoUnit[],
};
