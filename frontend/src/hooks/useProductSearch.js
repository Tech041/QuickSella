import { useMemo } from "react";

export function useProductSearch(products, searchTerm) {
  return useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return products;
    }

    return products.filter((product) =>
      `${product.name ?? product.generic ?? ""} ${product.brand ?? ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [products, searchTerm]);
}
