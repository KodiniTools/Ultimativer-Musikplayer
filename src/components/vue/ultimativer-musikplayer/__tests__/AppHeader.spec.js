import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import i18n from '../i18n'
import AppHeader from '../AppHeader.vue'

describe('AppHeader', () => {
  afterEach(() => {
    i18n.global.locale.value = 'de'
  })

  it('verlinkt zurück zur Landing-Page', () => {
    const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
    const link = wrapper.get('a.app__home')
    expect(link.attributes('href')).toBe('/ultimativer-musikplayer/')
    expect(link.attributes('aria-label')).toBe('Zur Startseite des Musikplayers')
    expect(link.text()).toBe('Startseite')
    expect(wrapper.get('h1').text()).toBe('Ultimativer Musikplayer')
  })

  it('zeigt im Header nur den Titel, ohne Untertitel und Logo', () => {
    const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
    expect(wrapper.find('.brand__logo').exists()).toBe(false)
    expect(wrapper.find('.brand i').exists()).toBe(false)
    expect(wrapper.find('.app__tagline').exists()).toBe(false)
    expect(wrapper.get('.brand').element.children).toHaveLength(1)
    expect(wrapper.get('.brand > h1').attributes('id')).toBe('main-title')
  })

  it('setzt den Titel zweifarbig wie im Equalizer', () => {
    const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
    expect(wrapper.get('h1 .app__title-lead').text()).toBe('Ultimativer')
    expect(wrapper.get('h1 .app__title-accent').text()).toBe('Musikplayer')
  })

  it('übersetzt den Rücklink', async () => {
    i18n.global.locale.value = 'en'
    const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
    expect(wrapper.get('a.app__home').text()).toBe('Home')
    expect(wrapper.get('h1').text()).toBe('Ultimate Music Player')
    expect(wrapper.get('a.app__home').attributes('aria-label')).toBe(
      'Back to the music player home page'
    )
  })

  describe('Embed-Ansicht', () => {
    it('verlinkt kodinitools.com im neuen Tab statt zur Landing-Page', () => {
      const wrapper = mount(AppHeader, { props: { embed: true }, global: { plugins: [i18n] } })
      const links = wrapper.findAll('a')
      expect(links).toHaveLength(1)
      const link = links[0]
      expect(link.classes()).toContain('app__home--embed')
      expect(link.attributes('href')).toBe('https://kodinitools.com/ultimativer-musikplayer/')
      expect(link.attributes('target')).toBe('_blank')
      expect(link.attributes('rel')).toBe('noopener')
      expect(link.text()).toBe('Auf KodiniTools öffnen')
      expect(link.attributes('aria-label')).toBe(
        'Musikplayer auf kodinitools.com in neuem Tab öffnen'
      )
      expect(link.get('i').attributes('aria-hidden')).toBe('true')
      expect(wrapper.get('h1').text()).toBe('Ultimativer Musikplayer')
    })

    it('übersetzt den Link', () => {
      i18n.global.locale.value = 'en'
      const wrapper = mount(AppHeader, { props: { embed: true }, global: { plugins: [i18n] } })
      const link = wrapper.get('a.app__home--embed')
      expect(link.text()).toBe('Open on KodiniTools')
      expect(link.attributes('aria-label')).toBe(
        'Open the music player on kodinitools.com in a new tab'
      )
    })

    it('zeigt in der Embed-Ansicht keinen Einbetten-Button', () => {
      const wrapper = mount(AppHeader, { props: { embed: true }, global: { plugins: [i18n] } })
      expect(wrapper.find('button.app__embed').exists()).toBe(false)
    })

    it('öffnet ohne embed-Prop keinen neuen Tab', () => {
      const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
      expect(wrapper.find('a.app__home--embed').exists()).toBe(false)
      expect(wrapper.get('a.app__home').attributes('target')).toBeUndefined()
    })
  })

  describe('Button „Einbetten“', () => {
    it('öffnet den Dialog und ist beschriftet', async () => {
      const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
      const button = wrapper.get('button.app__embed')
      expect(button.attributes('type')).toBe('button')
      expect(button.attributes('aria-haspopup')).toBe('dialog')
      expect(button.attributes('aria-label')).toBe('Player auf der eigenen Website einbetten')
      expect(button.text()).toBe('Einbetten')
      expect(button.get('i').attributes('aria-hidden')).toBe('true')
      await button.trigger('click')
      expect(wrapper.emitted('open-embed')).toHaveLength(1)
    })

    it('übersetzt den Button', () => {
      i18n.global.locale.value = 'en'
      const wrapper = mount(AppHeader, { global: { plugins: [i18n] } })
      expect(wrapper.get('button.app__embed').text()).toBe('Embed')
      expect(wrapper.get('button.app__embed').attributes('aria-label')).toBe(
        'Embed the player on your own website'
      )
    })
  })
})
