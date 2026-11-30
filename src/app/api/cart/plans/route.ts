import { NextResponse } from "next/server";
import { getPlanById } from "@/data/plans";
import { MAX_CART_ESIMS } from "@/lib/cart";

/**
 * Today's version of the plans in a visitor's cart, so a cart kept for days
 * shows current prices and drops plans no longer on sale. Public catalogue
 * data only.
 */
export function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, MAX_CART_ESIMS);
  return NextResponse.json({ plans: ids.map((id) => getPlanById(id)).filter(Boolean) });
}
