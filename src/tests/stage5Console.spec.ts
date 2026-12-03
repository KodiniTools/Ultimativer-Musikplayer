// @vitest-environment node
/**
 * Etappe 5 (Konsolen-Look): Die Wiedergabeliste ist eine dunkle Konsole und endet am Desktop
 * an der Unterkante der Bühne (scrollt darin), statt die Zeile zu verlängern.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8')
const css = read('../assets/styles/kodini-console-stage5.css').replace(/\/\*[\s\S]*?\*\//g, '')
const tokens = read('../design-system/tokens-console.css')

describe('Stylesheet Etappe 5', () => {
  it('begrenzt die Playlist am Desktop auf die Höhe der Bühne', () => {
    const desktop = css.slice(css.indexOf('@media (min-width: 1025px)'))
    expect(desktop).toMatch(/\.app__main \{[^}]*align-items: stretch;/)
    expect(desktop).toMatch(/\.app__main > \.stage \{[^}]*align-self: start;/)
    expect(desktop).toMatch(
      /\.app__main > \.playlist-panel \{[^}]*height: 0;[^}]*min-height: 100%;[^}]*max-height: none;/
    )
  })

  it('legt die Playlist in den dunklen Konsolen-Bereich', () => {
    expect(tokens).toMatch(
      /html\.kodini-player-page--app \.playlist-panel,\s*html\.kodini-player-page--app \.player-bar \{/
    )
    expect(css).toMatch(/\.playlist-panel \{[^}]*background: var\(--ds-console-bg\);/)
    expect(css).toMatch(/\.playlist li\.active,[^{]*\{[^}]*border-color: var\(--ds-console-gold\);/)
  })

  it('lässt die Seite bei zugeklapptem Equalizer in den Viewport passen', () => {
    const desktop = css.slice(css.indexOf('@media (min-width: 1025px)'))
    expect(desktop).toMatch(/\.app \{[^}]*padding-bottom: var\(--ds-player-reserve\);/)
    expect(desktop).toMatch(
      /\.visualizer \{[^}]*max-height: max\(\s*calc\(var\(--ds-space-16\) \* 3\),\s*calc\(100dvh - var\(--ds-stage-reserve\) - var\(--ds-page-offset\)\)\s*\);/
    )
    expect(tokens).toMatch(/--ds-player-reserve: 120px;/)
    expect(tokens).toMatch(/--ds-stage-reserve: 450px;/)
    expect(tokens).toMatch(/--ds-page-offset: 70px;/)
    expect(css).not.toMatch(/app__tagline/)
  })

  it('blendet den Footer der Player-Seite nur am Desktop aus', () => {
    const app = read('../pages/ultimativer-musikplayer/app.astro')
    expect(app).toMatch(
      /<div class="app-page-footer">\s*<!--#include virtual="\/partials\/footer\.html" -->\s*<\/div>/
    )
    const desktop = css.slice(css.indexOf('@media (min-width: 1025px)'))
    expect(desktop).toMatch(/\.app-page-footer \{[^}]*display: none;/)
    expect(css.slice(0, css.indexOf('@media (min-width: 1025px)'))).not.toMatch(/app-page-footer/)
  })

  it('hält den aufgeklappten Equalizer über der Player-Leiste', () => {
    expect(css).toMatch(/\.stage \.eq \{[^}]*scroll-margin-bottom: var\(--ds-player-reserve\);/)
  })
})
