import { getStripe } from "@/lib/checkout/stripe";
import { listOrdersByStripeCheckoutSessionId, markOrderFailed } from "@/lib/checkout/orders-repository";
import { getCoinBalance, openCoinSessions } from "./repository";
import { spendableCoins } from "./rules";

/**
 * How many coins go on a payment about to be created (call inside
 * withCoinLock). A payment page the customer left behind is closed first, so
 * the coins it held come back.
 */
export async function coinsForCheckout(email: string, totalCents: number): Promise<number> {
  for (const sessionId of await openCoinSessions(email)) {
    try {
      await getStripe().checkout.sessions.expire(sessionId);
      for (const order of await listOrdersByStripeCheckoutSessionId(sessionId)) await markOrderFailed(order.id);
    } catch (error) {
      // Already paid or closed: its coins stay as that payment left them.
      console.error("[rewards] Couldn't close an earlier payment page:", error instanceof Error ? error.message : error);
    }
  }
  return spendableCoins((await getCoinBalance(email)).available, totalCents);
}
