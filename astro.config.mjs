// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://francofontana.com.ar',
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: {
      prefixDefaultLocale: true
    }
  }
});
