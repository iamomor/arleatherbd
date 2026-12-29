import type { Product } from "./types";
export type ShopFilters = {
  q?: string; cat?: string; groupOf?: (category: string) => string;
  minPrice?: number | string | null; maxPrice?: number | string | null;
  size?: string | null; colour?: string; availability?: string;
  onSale?: boolean; sort?: string;
};
export declare const discountPercent: (p: Pick<Product, "price" | "comparePrice">) => number;
export declare const totalStock: (p: Product) => number;
export declare function filterProducts(products: Product[], f?: ShopFilters): Product[];
