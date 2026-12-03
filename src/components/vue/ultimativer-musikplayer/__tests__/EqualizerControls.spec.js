import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import i18n from '../i18n'
import EqualizerControls from '../EqualizerControls.vue'
import { usePlayerStore } from '../stores/playerStore'

describe('EqualizerControls', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('setzt je Band den Füllstand der Schiene (--eq-fill) aus dem Gain', async () => {
    const store = usePlayerStore()
    const wrapper = mount(EqualizerControls, { global: { plugins: [i18n] } })
    const sliders = () => wrapper.findAll('input.eq__slider')

    expect(sliders()).toHaveLength(10)
    expect(sliders()[0].element.style.getPropertyValue('--eq-fill')).toBe('50%')

    store.setEqBand(0, 12)
    store.setEqBand(1, -12)
    store.setEqBand(2, 6)
    await wrapper.vm.$nextTick()

    expect(sliders()[0].element.style.getPropertyValue('--eq-fill')).toBe('100%')
    expect(sliders()[1].element.style.getPropertyValue('--eq-fill')).toBe('0%')
    expect(sliders()[2].element.style.getPropertyValue('--eq-fill')).toBe('75%')
  })
})
