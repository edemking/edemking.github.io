/** Fictional counter for the ModNod ERP simulator. */
export type DemoProduct = {
  id: string;
  name: string;
  /** Price in Ghana cedis. */
  price: number;
  stock: { warehouse: number; shop: number };
  lowStockAt: number;
};

export const modnodDemo = {
  business: "Harbourline Supplies",
  teller: "Demo teller",
  products: [
    { id: "water-500", name: "Bottled water 500 ml", price: 3, stock: { warehouse: 120, shop: 24 }, lowStockAt: 5 },
    { id: "hibiscus-330", name: "Hibiscus drink 330 ml", price: 8, stock: { warehouse: 60, shop: 3 }, lowStockAt: 5 },
    { id: "groundnut-250", name: "Groundnut paste 250 g", price: 25, stock: { warehouse: 40, shop: 0 }, lowStockAt: 5 },
    { id: "chips-100", name: "Plantain chips 100 g", price: 6, stock: { warehouse: 80, shop: 18 }, lowStockAt: 5 },
  ] satisfies DemoProduct[],
};
