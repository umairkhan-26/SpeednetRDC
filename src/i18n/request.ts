import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { unstable_rethrow } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { loadMessages } from "./messages";
import { routing } from "./routing";

/**
 * The [locale] part of the address. next-intl's own detection (requestLocale) needs a header
 * that never arrives here (see the root layout), so without this every link and text in a
 * server component that does not name its language came out in English.
 */
async function localeFromAddress() {
  try {
    return await rootLocale();
  } catch (error) {
    unstable_rethrow(error);
    // Server Actions and Route Handlers have no root params: they name the language themselves.
    return undefined;
  }
}

export default getRequestConfig(async ({ requestLocale, locale: explicitLocale }) => {
  const requested = explicitLocale ?? (await requestLocale) ?? (await localeFromAddress());
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: await loadMessages(locale),
  };
});
