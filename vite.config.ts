import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { renderSurveyHtml } from './src/modules/landing/i18n/surveyHead';
import {
  DEFAULT_SURVEY_LOCALE,
  SURVEY_LOCALES,
  surveyLocaleHtmlFile,
} from './src/modules/landing/i18n/surveyLocales';

/**
 * Localised heads for the survey page. Build: renders the built survey.html once
 * per locale (survey.html for English, survey-<code>.html otherwise) so each
 * language ships its own lang/dir, title, canonical, hreflang and OG tags.
 * Dev: fills the template's head marker with the English tags.
 */
function surveyLocalePages(): Plugin {
  let isBuild = false;
  return {
    name: 'survey-locale-pages',
    enforce: 'post',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    transformIndexHtml(html, ctx) {
      if (isBuild || !ctx.filename.endsWith('survey.html')) return html;
      return renderSurveyHtml(html, DEFAULT_SURVEY_LOCALE);
    },
    generateBundle(_options, bundle) {
      const template = bundle[surveyLocaleHtmlFile(DEFAULT_SURVEY_LOCALE)];
      if (template?.type !== 'asset' || typeof template.source !== 'string') {
        this.error('survey.html was not emitted; cannot render localised survey pages');
      }
      const source = template.source;
      for (const locale of SURVEY_LOCALES) {
        const html = renderSurveyHtml(source, locale);
        if (locale === DEFAULT_SURVEY_LOCALE) template.source = html;
        else this.emitFile({ type: 'asset', fileName: surveyLocaleHtmlFile(locale), source: html });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), surveyLocalePages()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      // Two HTML entries over one bundle; survey.html is the template for every survey locale.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        survey: fileURLToPath(new URL('./survey.html', import.meta.url)),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/xlsx')) return 'xlsx';
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) return 'charts';
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/scheduler') ||
            id.includes('node_modules/@remix-run') ||
            id.includes('node_modules/react-router')
          ) {
            return 'react';
          }
        },
      },
    },
  },
});
