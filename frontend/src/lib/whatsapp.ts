import type { CartItem } from "@/types/product";
import { money as storeMoney } from "./utils";
// The message names the currency in full ("US$") so the merchant never
// reads a bare "$" as another country's dollar.
const money = (amount: number, currency: string, minorUnit: number) =>
  (currency === "USD" ? "US" : "") + storeMoney(amount, currency, minorUnit);
import { absoluteUrl } from "./site";
export function cartTotal(items: CartItem[]): number {
  if (!items.length) throw new Error("El carrito está vacío.");
  const first = items[0].product;
  for (const { product: p, quantity: q } of items) {
    if (!Number.isInteger(q) || q < 1 || q > p.maxQuantity)
      throw new Error("Cantidad inválida.");
    if (!Number.isSafeInteger(p.price) || p.price < 0)
      throw new Error("Precio inválido.");
    if (p.currency !== first.currency || p.minorUnit !== first.minorUnit)
      throw new Error("No se pueden mezclar monedas.");
  }
  const total = items.reduce(
    (sum, { product, quantity }) => sum + product.price * quantity,
    0,
  );
  if (!Number.isSafeInteger(total))
    throw new Error("El total excede el límite permitido.");
  return total;
}
export function whatsappMessage(items: CartItem[], reference?: string): string {
  const total = cartTotal(items);
  const lines = items.map(({ product: p, quantity }) => {
    return [
      p.name.replace(/[\r\n]+/g, " "),
      `Precio unitario: ${money(p.price, p.currency, p.minorUnit)}`,
      `Cantidad: ${quantity}`,
      // The product's page in the store, so the merchant opens exactly what
      // was ordered (not a link to a photo).
      `Producto: ${absoluteUrl(`/producto/${encodeURIComponent(p.slug)}`)}`,
    ].join("\n");
  });
  return [
    "¡Hola Leonardo! Quisiera realizar el siguiente pedido desde la página web:",
    ...(reference ? [`Referencia del pedido: ${reference}`] : []),
    ...lines,
    [
      `Total Calculado: ${money(total, items[0].product.currency, items[0].product.minorUnit)}`,
    ].join("\n"),
  ].join("\n\n");
}
export function whatsappLink(
  items: CartItem[],
  phone: string,
  reference?: string,
): string {
  if (!/^[1-9]\d{7,14}$/.test(phone))
    throw new Error(
      "Configura el número de WhatsApp con código de país y solo dígitos.",
    );
  return `https://wa.me/${phone}?text=${encodeURIComponent(whatsappMessage(items, reference))}`;
}
