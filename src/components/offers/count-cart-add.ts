/** Fire and forget: an anonymous count for the admin panel. */
export function countCartAdd(planId: string): void {
  fetch("/api/offers/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }), keepalive: true }).catch(() => {});
}
