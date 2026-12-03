/**
 * Misst, wie viel Höhe oberhalb der App liegt (globale Navigation aus dem SSI-Partial),
 * und schreibt sie als `--ds-page-offset` auf <html>. Die Styles ziehen den Wert von der
 * Visualizer-Höhe ab, damit die Player-Seite bei zugeklapptem Equalizer in den Viewport passt.
 *
 * @param {HTMLElement} appEl Wurzelelement der App (`.app`)
 * @param {HTMLElement} [root] Ziel der Variable, Standard <html>
 * @returns {() => void} beendet die Beobachtung
 */
export function observePageOffset(appEl, root = document.documentElement) {
  if (!appEl) return () => {}

  const apply = () => {
    const offset = Math.max(0, Math.round(appEl.getBoundingClientRect().top + window.scrollY))
    root.style.setProperty('--ds-page-offset', `${offset}px`)
  }

  apply()
  window.addEventListener('resize', apply)
  // Die Navigation wird per SSI/Skript nachgeladen und kann ihre Höhe ändern (Umbruch, Sprache).
  const observer = 'ResizeObserver' in window ? new ResizeObserver(apply) : null
  observer?.observe(document.body)

  return () => {
    window.removeEventListener('resize', apply)
    observer?.disconnect()
  }
}
