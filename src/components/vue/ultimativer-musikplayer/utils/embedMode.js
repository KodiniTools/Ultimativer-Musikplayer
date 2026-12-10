/**
 * Embed-Ansicht (embed.astro setzt html.kodini-player-page--embed).
 * Dort gelten Theme und Sprache nur aus der URL (?theme, ?lang) bzw. als Standard:
 * Nichts wird aus localStorage gelesen oder dorthin geschrieben, sonst würde die
 * Einstellung der Hauptseite die Vorschau überstimmen (gleiche Origin) und umgekehrt.
 * @param {Document} [doc]
 */
export function isEmbedPage(doc = globalThis.document) {
  return Boolean(doc?.documentElement?.classList.contains('kodini-player-page--embed'))
}
