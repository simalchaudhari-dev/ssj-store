import { handle, json, readJson } from "@/server/http";
import { quoteSchema } from "@/server/api/schemas";
import { quote } from "@/server/api/orderService";

/**
 * POST /api/checkout/quote  { items: [{ productId, qty }], delivery: "home" | "pickup" }
 *   -> { lines, subtotal, deliveryFee, total, freeDeliveryAbove, issues, canOrder }
 * Prices come from the catalogue, never from the browser. Changes nothing.
 */
export const POST = handle(async (request) => json(await quote(await readJson(request, quoteSchema))));
