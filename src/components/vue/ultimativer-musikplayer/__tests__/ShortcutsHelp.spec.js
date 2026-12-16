import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import i18n from '../i18n'
import ShortcutsHelp from '../ShortcutsHelp.vue'

const SYMBOLS = /[←-⇿☀-➿\u{1f000}-\u{1faff}]/u

function mountHelp() {
  return mount(ShortcutsHelp, {
    props: { visible: true },
    global: { plugins: [i18n], stubs: { teleport: true, transition: false } },
  })
}

describe('ShortcutsHelp', () => {
  afterEach(() => {
    i18n.global.locale.value = 'de'
  })

  it('beschriftet die Pfeiltasten mit Text statt Symbolen (DE)', () => {
    const keys = mountHelp()
      .findAll('kbd')
      .map((kbd) => kbd.text())
    expect(keys).toEqual(
      expect.arrayContaining(['Pfeil links', 'Pfeil rechts', 'Pfeil hoch', 'Pfeil runter'])
    )
    expect(keys.join(' ')).not.toMatch(SYMBOLS)
  })

  it('beschriftet die Pfeiltasten auf Englisch', () => {
    i18n.global.locale.value = 'en'
    const keys = mountHelp()
      .findAll('kbd')
      .map((kbd) => kbd.text())
    expect(keys).toEqual(
      expect.arrayContaining(['Left arrow', 'Right arrow', 'Up arrow', 'Down arrow'])
    )
  })

  it('zeigt die übrigen Tasten unverändert', () => {
    const keys = mountHelp()
      .findAll('kbd')
      .map((kbd) => kbd.text())
    expect(keys).toEqual(expect.arrayContaining(['Space', 'K', 'N', 'P', 'M', 'L', 'S', '?']))
  })
})
