export const categories = [
  "Graphics Cards",
  "Laptops",
  "Monitors",
  "Keyboards",
  "Mouse",
];
export const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    price,
  );
export const categoryUrl = (category) =>
  `/?category=${encodeURIComponent(category)}#products`;

export const matchesProductSearch = (product, searchTerm) => {
  const searchableText =
    `${product.title} ${product.brand || ""} ${product.category} ${product.description} ${(product.specifications || []).map(({ label, value }) => `${label} ${value}`).join(" ")}`.toLowerCase();
  return searchTerm
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => searchableText.includes(word));
};
