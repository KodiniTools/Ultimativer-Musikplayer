/** Öffentliche Adresse der Embed-Ansicht (src/pages/ultimativer-musikplayer/embed.astro). */
export const EMBED_URL = 'https://kodinitools.com/ultimativer-musikplayer/embed/'

/** Empfohlene iframe-Höhe in px (Desktop; passt auch mobil, die Seite scrollt im Frame). */
export const EMBED_HEIGHT = 820

const THEMES = ['light', 'dark']
const LOCALES = ['de', 'en']

/**
 * Adresse der Embed-Ansicht. Standardwerte (hell, Deutsch) werden weggelassen,
 * damit die URL kurz bleibt; ungültige Werte fallen auf den Standard zurück.
 * @param {{ theme?: string, locale?: string }} [opts]
 */
export function buildEmbedUrl({ theme = 'light', locale = 'de' } = {}) {
  const params = new URLSearchParams()
  if (THEMES.includes(theme) && theme !== 'light') params.set('theme', theme)
  if (LOCALES.includes(locale) && locale !== 'de') params.set('lang', locale)
  const query = params.toString()
  return query ? `${EMBED_URL}?${query}` : EMBED_URL
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/**
 * iframe-Code zum Kopieren.
 * @param {{ theme?: string, locale?: string, title: string }} opts
 */
export function buildEmbedCode({ theme, locale, title }) {
  return [
    '<iframe',
    `  src="${escapeAttr(buildEmbedUrl({ theme, locale }))}"`,
    `  title="${escapeAttr(title)}"`,
    '  width="100%"',
    `  height="${EMBED_HEIGHT}"`,
    '  style="border: 0; border-radius: 12px; max-width: 1280px"',
    '  allow="autoplay; fullscreen"',
    '  loading="lazy"',
    '></iframe>',
  ].join('\n')
}
