export type Product = {
  id: string;
  /** Last edit in Sanity (ISO); feeds the sitemap's <lastmod>. */
  updatedAt?: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
  gallery: { src: string; thumb: string; alt: string }[];
  price: number;
  regularPrice: number;
  currency: string;
  minorUnit: number;
  categories: { name: string; slug: string }[];
  inStock: boolean;
  purchasable: boolean;
  hasOptions: boolean;
  maxQuantity: number;
  onSale: boolean;
};
export type CartItem = { product: Product; quantity: number };
