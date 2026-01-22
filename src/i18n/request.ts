import { getRequestConfig } from 'next-intl/server';
import { routing, locales, type Locale } from './routing';

function isValidLocale(locale: string | undefined): locale is Locale {
  return !!locale && locales.includes(locale as Locale);
}

export default getRequestConfig(async ({ requestLocale }) => {
    let locale = await requestLocale;

    if (!isValidLocale(locale)) {
        locale = routing.defaultLocale;
    }

    return {
        locale,
        messages: (await import(`../../messages/${locale}.json`)).default
    };
});
