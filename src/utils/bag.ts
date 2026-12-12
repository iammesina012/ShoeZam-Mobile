import { PRODUCTS } from "@/data/products";
import type { BagItem, Product } from "@/types";

export type BagLine = {
  item: BagItem;
  product: Product;
  lineTotal: number;
};

// Pairs each bag item with its product. Items whose product no longer
// exists are left out.
export function getBagLines(bagItems: BagItem[]): BagLine[] {
  return bagItems.flatMap((item) => {
    const product = PRODUCTS.find((shoe) => shoe.id === item.productId);

    if (!product) return [];

    return [{ item, product, lineTotal: product.price * item.quantity }];
  });
}

export function getBagTotal(bagLines: BagLine[]) {
  return bagLines.reduce((total, line) => total + line.lineTotal, 0);
}
