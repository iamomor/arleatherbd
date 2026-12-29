// Shared shop filter logic — used by the shop page and scripts/qa-workflow.mjs.
export const discountPercent = (p) =>
  p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
export const totalStock = (p) => (p.variants || []).reduce((a, v) => a + v.stock, 0);

/**
 * filters: { q, cat, groupOf (fn category->group), minPrice, maxPrice, size, colour,
 *            availability: 'all'|'in'|'out', onSale: bool, sort }
 * cat matches product.category OR its group (e.g. "Men's Shoes" matches Formal/Boots/...).
 */
export function filterProducts(products, f = {}) {
  const groupOf = f.groupOf || (() => "");
  let list = products.filter((p) => {
    if (!p.active) return false;
    if (f.cat && f.cat !== "All" && p.category !== f.cat && groupOf(p.category) !== f.cat) return false;
    if (f.q) {
      const hay = `${p.name} ${p.category} ${groupOf(p.category)} ${p.colour} ${(p.variants || []).map((v) => v.colour).join(" ")} ${p.description || ""}`.toLowerCase();
      if (!hay.includes(String(f.q).toLowerCase())) return false;
    }
    if (f.minPrice != null && f.minPrice !== "" && p.price < Number(f.minPrice)) return false;
    if (f.maxPrice != null && f.maxPrice !== "" && p.price > Number(f.maxPrice)) return false;
    if (f.size && !p.variants.some((v) => String(v.size) === String(f.size) && v.stock > 0)) return false;
    if (f.colour && f.colour !== "All" && p.colour !== f.colour && !(p.variants || []).some((v) => v.colour === f.colour)) return false;
    if (f.availability === "in" && totalStock(p) <= 0) return false;
    if (f.availability === "out" && totalStock(p) > 0) return false;
    if (f.onSale && discountPercent(p) <= 0) return false;
    return true;
  });
  const sort = f.sort || "featured";
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  else if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "discount") list = [...list].sort((a, b) => discountPercent(b) - discountPercent(a));
  else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  return list;
}
