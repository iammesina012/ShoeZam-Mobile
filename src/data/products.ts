import type { Product } from "@/types";

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Blondey McCoy X Adidas Superstar 80",
    brand: "Adidas",
    price: 24995,
    description: "",
    image: require("@/assets/images/products/adidas/adidas-blondey-mccoy-adidas-superstar-80-white.png"),
    colors: [
      { name: "Cloud White", swatch: "#F5F5F0" },
      { name: "Core Black", swatch: "#202020" },
      { name: "Red", swatch: "#C62828" },
    ],
    sizes: ["6.5", "7", "7.5", "8", "8.5", "9", "9.5"],
  },
  {
    id: "2",
    name: "Converse Chuck 70 Trippy Heel Men's",
    brand: "Converse",
    price: 2774.87,
    description: "",
    image: require("@/assets/images/products/converse/converse-chuck-70-trippy-heel-mens.png"),
    colors: [
      { name: "Cream", swatch: "#E8DDC7" },
      { name: "Charcoal", swatch: "#414141" },
      { name: "Blue", swatch: "#4169A1" },
    ],
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10"],
  },
  {
    id: "3",
    name: "New Balance 574 Core Men's",
    brand: "New Balance",
    price: 4995,
    description: "",
    image: require("@/assets/images/products/new-balance/new-balance-574-core-mens.png"),
    colors: [
      { name: "Black", swatch: "#111111" },
      { name: "Iron Grey", swatch: "#9CA3AF" },
      { name: "Blue", swatch: "#1E3A8A" },
    ],
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10"],
  },
  {
    id: "4",
    name: "Nike SB Ben & Jerry's Dunk Low Pro 2020",
    brand: "Nike",
    price: 88995,
    description: "",
    image: require("@/assets/images/products/nike/nike-sb-ben-and-jerrys-dunk-low-pro-2020.png"),
    colors: [
      { name: "Mint", swatch: "#73C6A5" },
      { name: "Pink", swatch: "#E88CA8" },
      { name: "Yellow", swatch: "#F2C94C" },
    ],
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10"],
  },
  {
    id: "5",
    name: "Vans Old Skool LX Comme Des Garcons",
    brand: "Vans",
    price: 8495,
    description: "",
    image: require("@/assets/images/products/vans/vans-old-skool-lx-comme-des-garcons-black.png"),
    colors: [
      { name: "Black", swatch: "#202020" },
      { name: "Burgundy", swatch: "#7A263A" },
      { name: "Olive", swatch: "#6B7043" },
    ],
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10"],
  },
];
