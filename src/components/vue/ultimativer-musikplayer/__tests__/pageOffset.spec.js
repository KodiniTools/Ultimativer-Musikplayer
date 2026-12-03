import { afterEach, describe, expect, it, vi } from 'vitest'
import { observePageOffset } from '../utils/pageOffset'

describe('observePageOffset', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.documentElement.style.removeProperty('--ds-page-offset')
  })

  const appAt = (top) => {
    const el = document.createElement('div')
    el.getBoundingClientRect = () => ({ top: top.value })
    return el
  }
  const offset = () => document.documentElement.style.getPropertyValue('--ds-page-offset')

  it('schreibt die Höhe oberhalb der App als --ds-page-offset auf <html>', () => {
    const stop = observePageOffset(appAt({ value: 96.4 }))
    expect(offset()).toBe('96px')
    stop()
  })

  it('folgt Größenänderungen und hört nach stop() auf', () => {
    const top = { value: 70 }
    const stop = observePageOffset(appAt(top))
    top.value = 120
    window.dispatchEvent(new Event('resize'))
    expect(offset()).toBe('120px')

    stop()
    top.value = 10
    window.dispatchEvent(new Event('resize'))
    expect(offset()).toBe('120px')
  })

  it('rechnet die Scrollposition heraus und wird nie negativ', () => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(200)
    const stop = observePageOffset(appAt({ value: -130 }))
    expect(offset()).toBe('70px')
    stop()

    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0)
    observePageOffset(appAt({ value: -5 }))()
    expect(offset()).toBe('0px')
  })

  it('tut ohne Element nichts', () => {
    expect(() => observePageOffset(null)()).not.toThrow()
    expect(offset()).toBe('')
  })
})
