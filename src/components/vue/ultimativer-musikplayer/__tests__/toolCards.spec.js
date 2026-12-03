// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import de from '../i18n/locales/de.js'
import en from '../i18n/locales/en.js'
import { AUDIO_TOOLS } from '../../../../config/audioTools.js'

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8')
const landing = read('../../../../pages/ultimativer-musikplayer/index.astro')
const app = read('../App.vue')

const EXPECTED = {
  converter: 'https://kodinitools.com/mp3konverter/',
  playlist: 'https://kodinitools.com/playlistkonverter/',
  equalizer: 'https://kodinitools.com/equaliser19/',
  visualizer: 'https://kodinitools.com/visualizer/',
  normalizer: 'https://kodinitools.com/audionormalisierer/',
  cutter: 'https://kodinitools.com/audio-cutter/',
}

describe('Weitere Audio-Tools', () => {
  it('listet die sechs Tools in fester Reihenfolge', () => {
    expect(AUDIO_TOOLS.map((tool) => [tool.key, tool.url])).toEqual(Object.entries(EXPECTED))
    for (const tool of AUDIO_TOOLS) expect(tool.icon).toMatch(/^fa-solid fa-[a-z-]+$/)
  })

  it.each(Object.keys(EXPECTED))('%s hat Name und Beschreibung in DE und EN', (key) => {
    for (const locale of [de, en]) {
      expect(locale.tools[key].name).toBeTruthy()
      expect(locale.tools[key].desc).toBeTruthy()
    }
  })

  it('stehen auf der Landingpage oberhalb der FAQ, nicht mehr im Player', () => {
    const tools = landing.indexOf('<section id="tools" class="tools">')
    const faq = landing.indexOf('<section id="faq" class="faq">')
    expect(tools).toBeGreaterThan(-1)
    expect(tools).toBeLessThan(faq)
    expect(landing).toContain('{AUDIO_TOOLS.map((tool) =>')
    expect(landing).toContain('data-i18n="tools.title"')
    expect(landing).toContain('data-i18n="tools.cta"')
    expect(landing).toContain('rel="noopener noreferrer"')
    expect(app).not.toMatch(/ToolCards|tool-cards/)
  })
})
