// @vitest-environment node
/**
 * Landingpage: Reihenfolge der Abschnitte, Du-Form ohne Symbole und korrekte Tool-Angaben.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import de from '../components/vue/ultimativer-musikplayer/i18n/locales/de.js'
import en from '../components/vue/ultimativer-musikplayer/i18n/locales/en.js'
import { pageMeta } from '../config/pageMeta.js'

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8')
const page = read('../pages/ultimativer-musikplayer/index.astro')
const SYMBOLS = /[←-⇿■-◿☀-➿\u{1f000}-\u{1faff}]/u

const landingText = (locale: Record<string, unknown>) =>
  JSON.stringify(['hero', 'features', 'steps', 'faq', 'cta', 'tools'].map((k) => locale[k]))

describe('Landingpage-Inhalt', () => {
  it('ordnet Funktionen, drei Schritte, FAQ, Schluss-Aufruf und Tools in dieser Reihenfolge', () => {
    const order = ['id="features"', 'id="steps"', 'id="faq"', 'class="cta"', 'id="tools"'].map(
      (marker) => page.indexOf(marker)
    )
    expect(order.every((index) => index > -1)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  it('hat drei Schritte in DE und EN', () => {
    for (const locale of [de, en])
      for (const step of ['load', 'setup', 'listen']) {
        expect(locale.steps[step].title).toBeTruthy()
        expect(locale.steps[step].desc).toBeTruthy()
      }
    expect(page).toContain('data-i18n="steps.title"')
  })

  it('zeigt keine Icons und keine Symbole', () => {
    expect(page).not.toMatch(/<i\s|fa-solid|faq-icon|feature-icon/)
    expect(page).not.toMatch(SYMBOLS)
    for (const locale of [de, en]) expect(landingText(locale)).not.toMatch(SYMBOLS)
  })

  it('spricht im Deutschen mit Du an', () => {
    expect(landingText(de)).not.toMatch(/\b(Sie|Ihr|Ihre|Ihrem|Ihren|Ihrer|Ihnen)\b/)
    expect(de.embed.intro).not.toMatch(/\b(Sie|Ihrer?)\b/)
  })

  it('beschreibt den Wiedergabelisten-Konverter als Zusammenfügen und nutzt die Menünamen', () => {
    expect(de.tools.playlist.name).toBe('Wiedergabelisten-Konverter')
    expect(de.tools.playlist.desc).toMatch(/zusammenfügen/)
    expect(en.tools.playlist.desc).toMatch(/[Mm]erge/)
    expect(de.tools.cutter.name).toBe('Audio-Schneider')
    expect(de.tools.equalizer.name).toBe('19-Band Equalizer')
    expect(de.tools.normalizer.name).toBe('Audio-Normalizer')
  })

  it('nennt überall 10 Visualizer-Modi, mit den Namen aus der Auswahl im Player', () => {
    expect(pageMeta.de.description).toContain('10 Visualisierungen')
    expect(pageMeta.en.description).toContain('10 visualizer modes')
    expect(page).not.toContain('7 Visualisierungen')
    for (const name of ['Mirror Bars', 'Liquid Wave', 'DNA Helix', 'Mandala', 'Sparks'])
      expect(de.features.viz.desc).toContain(name)
  })
})

describe('Landingpage: Alt-Text des Hero-Bildes', () => {
  it('beschreibt das Bild in DE und EN und wird beim Sprachwechsel übernommen', () => {
    expect(de.hero.imageAlt).toMatch(/Kopfhörern/)
    expect(en.hero.imageAlt).toMatch(/headphones/)
    expect(page).toMatch(/class="hero-image"[\s\S]*?alt=\{t\.hero\.imageAlt\}/)
    expect(page).toContain('data-i18n-alt="hero.imageAlt"')
    expect(page).toContain("querySelectorAll('[data-i18n-alt]')")
    expect(page).not.toMatch(/class="hero-image"[\s\S]*?alt=""/)
  })
})
