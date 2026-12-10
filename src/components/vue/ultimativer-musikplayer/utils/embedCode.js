/** Öffentliche Adresse der Embed-Ansicht (src/pages/ultimativer-musikplayer/embed.astro). */
export const EMBED_URL = 'https://kodinitools.com/ultimativer-musikplayer/embed/'

/** Empfohlene iframe-Höhe in px (Desktop; passt auch mobil, die Seite scrollt im Frame). */
export const EMBED_HEIGHT = 820

const THEMES = ['light', 'dark']
const LOCALES = ['de', 'en']

/**
 * Adresse der Embed-Ansicht. Theme und Sprache stehen immer explizit in der URL,
 * damit nichts vom Zustand der Hauptseite abhängt; ungültige Werte fallen auf hell/Deutsch.
 * @param {{ theme?: string, locale?: string }} [opts]
 */
export function buildEmbedUrl({ theme = 'light', locale = 'de' } = {}) {
  const params = new URLSearchParams({
    theme: THEMES.includes(theme) ? theme : 'light',
    lang: LOCALES.includes(locale) ? locale : 'de',
  })
  return `${EMBED_URL}?${params}`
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
