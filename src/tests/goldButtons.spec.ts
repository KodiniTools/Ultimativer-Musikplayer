// @vitest-environment node
/**
 * Hellgold-Buttons (Vorschau): Dark mit dunkler Schrift, Light mit weißer Schrift
 * und dunklem Umriss. Prüft Kontraste (WCAG AA), Einbindung und Geltungsbereich.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { contrastRatio, parseBlock } from '../design-system/__tests__/tokenTestUtils'

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8')
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

const tokens = read('../design-system/tokens-buttons.css')
const dark = parseBlock(tokens, ':root', 'tokens-buttons.css')
const light = parseBlock(tokens, '.light-theme', 'tokens-buttons.css')
const styles = strip(read('../assets/styles/kodini-buttons-gold.css'))

/** Alle Hex-Werte eines Tokens (Fläche plus Verlaufsstopps). */
const hexes = (value: string | undefined) => (value ?? '').match(/#[0-9a-f]{6}/gi) ?? []
const FILLS = [
  ...hexes(dark['--ds-btn-gold']),
  ...hexes(dark['--ds-btn-gold-grad']),
  ...hexes(dark['--ds-btn-gold-hover']),
  ...hexes(dark['--ds-btn-gold-grad-hover']),
  ...hexes(dark['--ds-btn-gold-pressed']),
  ...hexes(dark['--ds-btn-gold-grad-pressed']),
]

describe('Hellgold-Buttons', () => {
  it('hat Flächen in allen Zuständen', () => {
    expect(FILLS.length).toBeGreaterThanOrEqual(10)
  })

  it('Dark: dunkle Schrift erreicht auf jeder Goldstufe 4.5:1', () => {
    for (const fill of FILLS)
      expect(contrastRatio(dark['--ds-on-btn-gold'] as string, fill)).toBeGreaterThanOrEqual(4.5)
  })

  it('Light: weiße Schrift mit dunklem Umriss, Umriss erreicht 4.5:1 auf jeder Goldstufe', () => {
    expect(light['--ds-on-btn-gold']).toBe('#ffffff')
    const outline = hexes(light['--ds-btn-gold-text-outline'])
    expect(outline.length).toBe(8)
    expect(new Set(outline.map((c) => c.toLowerCase())).size).toBe(1)
    const stroke = outline[0] as string
    for (const fill of FILLS) expect(contrastRatio(stroke, fill)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#ffffff', stroke)).toBeGreaterThanOrEqual(4.5)
  })

  it('Rahmen hebt die Fläche auf hellen Seiten mit 3:1 ab (WCAG 1.4.11)', () => {
    for (const page of ['#ffffff', '#f6f5f1', '#eef5fc'])
      expect(contrastRatio(dark['--ds-btn-gold-border'] as string, page)).toBeGreaterThanOrEqual(3)
  })

  it('wird auf allen drei Seiten nach den übrigen Styles geladen', () => {
    expect(read('../assets/styles/main.css')).toContain(
      "@import '../../design-system/tokens-buttons.css';"
    )
    for (const page of ['index', 'app', 'embed']) {
      const astro = read(`../pages/ultimativer-musikplayer/${page}.astro`)
      const imports = [...astro.matchAll(/^import '([^']+\.css)'/gm)].map((m) => m[1])
      expect(imports.at(-1)).toBe('../../assets/styles/kodini-buttons-gold.css')
    }
  })

  it('erfasst die Buttons von Landing, Player und Embed-Dialog, nicht Löschen', () => {
    for (const cls of [
      '.player-bar .pbar-btn',
      '.control-btn-sm',
      '.stage .uploader .uploader__btn',
      '.eq__toggle',
      '.eq__reset',
      '.app__embed',
      '.shortcuts-fab',
      '.embed-btn',
      '.landing-page .btn-hero',
    ])
      expect(styles).toContain(cls)
    expect(styles).not.toMatch(/delete-track-btn|clear-all-btn/)
  })

  it('zeigt aktive Umschalter mit Innenring, nicht nur über Farbe', () => {
    expect(styles).toMatch(/pbar-btn--active[\s\S]*box-shadow: var\(--ds-btn-gold-pressed-ring\)/)
    expect(dark['--ds-btn-gold-pressed-ring']).toMatch(/^inset 0 0 0 2px #/)
  })

  it('behält den Fokusring', () => {
    expect(styles).toMatch(
      /:focus-visible \{\s*outline: none;\s*box-shadow: var\(--ds-focus-ring\);/
    )
  })
})
