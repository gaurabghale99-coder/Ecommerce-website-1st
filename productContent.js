import catalog from "./src/data/catalog.json";

export const products = catalog.products;
export const catalogInfo = {
  updatedAt: catalog.updatedAt,
  currency: catalog.currency,
  exchangeRate: catalog.exchangeRate,
};
