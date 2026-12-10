import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(__dirname, '../..')
const embed = readFileSync(resolve(root, 'src/pages/ultimativer-musikplayer/embed.astro'), 'utf8')
const app = readFileSync(resolve(root, 'src/pages/ultimativer-musikplayer/app.astro'), 'utf8')
const nginx = readFileSync(resolve(root, 'nginx.conf'), 'utf8')

/** Inhalt eines nginx-location-Blocks (ohne verschachtelte Blöcke). */
function locationBlock(prefix: string): string {
  const start = nginx.indexOf(`location ^~ ${prefix} {`)
  expect(start, `location ${prefix} fehlt`).toBeGreaterThan(-1)
  return nginx.slice(start, nginx.indexOf('\n}', start))
}

describe('Embed-Ansicht (/ultimativer-musikplayer/embed/)', () => {
  it('bindet keine SSI-Partials von kodinitools.com ein', () => {
    expect(embed).not.toMatch(/<!--#include/)
    expect(app).toMatch(/<!--#include virtual="\/partials\/nav.html"/)
  })

  it('rendert den Player im Embed-Modus mit denselben Styles wie die App-Seite', () => {
    expect(embed).toMatch(/<App client:only="vue" embed \/>/)
    const imports = (src: string) => src.match(/^import '.*'$/gm)
    expect(imports(embed)).toEqual(imports(app))
    expect(embed).toMatch(
      /class="kodini-player-page kodini-player-page--app kodini-player-page--embed"/
    )
  })

  it('wird nicht indexiert und verweist kanonisch auf die App-Seite', () => {
    expect(embed).not.toMatch(/localStorage/)
    expect(embed).toMatch(/<meta name="robots" content="noindex, follow" \/>/)
    expect(embed).toMatch(
      /<link rel="canonical" href="https:\/\/kodinitools.com\/ultimativer-musikplayer\/app\/" \/>/
    )
  })
})

describe('nginx: Einbetten nur auf der Embed-Route', () => {
  it('erlaubt fremde Domains auf /embed/ ohne SSI', () => {
    const block = locationBlock('/ultimativer-musikplayer/embed/')
    expect(block).toMatch(/add_header Content-Security-Policy\s+"frame-ancestors \*"/)
    expect(block).toMatch(/add_header Cross-Origin-Resource-Policy\s+"cross-origin"/)
    expect(block).toMatch(/ssi off;/)
    expect(block).not.toMatch(/X-Frame-Options/)
  })

  it('behält den Clickjacking-Schutz für Landingpage und App', () => {
    const block = locationBlock('/ultimativer-musikplayer/')
    expect(block).toMatch(/add_header X-Frame-Options\s+"SAMEORIGIN"/)
    expect(block).toMatch(/add_header Content-Security-Policy\s+"frame-ancestors 'self'"/)
  })
})
