export function mergeCatalogItems(...groups) {
  const seen = new Map();
  groups.flat().forEach((item) => {
    if (!item) return;
    const key = item.id ?? `${item.name}-${item.brand}-${item.cat}`;
    if (!seen.has(key)) {
      seen.set(key, item);
    }
  });
  return [...seen.values()];
}

export function matchesCategoryAliases(product, aliases = []) {
  const normalized = String(
    product?.cat || product?.category || product?.subCategory || "",
  ).toLowerCase();
  return aliases.some((alias) => {
    const target = String(alias || "").toLowerCase();
    return normalized === target || normalized.includes(target);
  });
}
