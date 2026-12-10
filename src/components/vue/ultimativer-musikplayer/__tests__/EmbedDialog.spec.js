import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import i18n from '../i18n'
import EmbedDialog from '../EmbedDialog.vue'
import { EMBED_URL, buildEmbedCode, buildEmbedUrl } from '../utils/embedCode'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function mountDialog(props = {}) {
  return mount(EmbedDialog, {
    props: { visible: true, ...props },
    global: { plugins: [i18n], stubs: { teleport: true, transition: false } },
    attachTo: document.body,
  })
}

describe('embedCode', () => {
  it('nennt Theme und Sprache immer explizit, auch für hell/Deutsch', () => {
    expect(buildEmbedUrl()).toBe(`${EMBED_URL}?theme=light&lang=de`)
    expect(buildEmbedUrl({ theme: 'light', locale: 'de' })).toBe(`${EMBED_URL}?theme=light&lang=de`)
  })

  it('setzt theme und lang für Dunkel und Englisch, ignoriert Unbekanntes', () => {
    expect(buildEmbedUrl({ theme: 'dark', locale: 'en' })).toBe(`${EMBED_URL}?theme=dark&lang=en`)
    expect(buildEmbedUrl({ theme: 'sepia', locale: 'fr' })).toBe(`${EMBED_URL}?theme=light&lang=de`)
  })

  it('erzeugt einen iframe mit escaptem Titel', () => {
    const code = buildEmbedCode({ theme: 'dark', locale: 'de', title: 'A "B" <C>' })
    expect(code).toMatch(/^<iframe\n/)
    expect(code).toContain(`src="${EMBED_URL}?theme=dark&amp;lang=de"`)
    expect(code).toContain('title="A &quot;B&quot; &lt;C&gt;"')
    expect(code).toContain('loading="lazy"')
    expect(code).toMatch(/><\/iframe>$/)
  })
})

describe('EmbedDialog', () => {
  afterEach(() => {
    i18n.global.locale.value = 'de'
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('ist ein beschrifteter Dialog mit fokussiertem Schließen-Button', async () => {
    const wrapper = mountDialog()
    await flush()
    const dialog = wrapper.get('[role="dialog"]')
    expect(dialog.attributes('aria-modal')).toBe('true')
    expect(wrapper.get('#embed-dialog-title').text()).toBe('Player einbetten')
    const close = wrapper.get('.embed-modal__close')
    expect(close.attributes('aria-label')).toBe('Schließen')
    expect(document.activeElement).toBe(close.element)
    wrapper.unmount()
  })

  it('übernimmt Theme und Sprache des Players und aktualisiert den Code', async () => {
    const wrapper = mountDialog({ initialTheme: 'dark', initialLocale: 'en' })
    const textarea = wrapper.get('textarea')
    expect(textarea.element.value).toContain(`src="${EMBED_URL}?theme=dark&amp;lang=en"`)
    expect(textarea.element.value).toContain('title="Ultimate Music Player – KodiniTools"')

    await wrapper.get('[data-test="embed-theme"]').setValue('light')
    await wrapper.get('[data-test="embed-locale"]').setValue('de')
    expect(textarea.element.value).toContain(`src="${EMBED_URL}?theme=light&amp;lang=de"`)
    expect(textarea.element.value).toContain('title="Ultimativer Musikplayer – KodiniTools"')

    const preview = wrapper.get('a.embed-btn')
    expect(preview.attributes('href')).toBe(`${EMBED_URL}?theme=light&lang=de`)
    expect(preview.attributes('target')).toBe('_blank')
    expect(preview.attributes('rel')).toBe('noopener')
    expect(preview.attributes('aria-label')).toBe('Vorschau der Embed-Ansicht in neuem Tab öffnen')
    wrapper.unmount()
  })

  it('kopiert den Code und meldet es per Statuszeile', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = mountDialog()
    await wrapper.get('.embed-btn--primary').trigger('click')
    await flush()
    expect(writeText).toHaveBeenCalledWith(wrapper.get('textarea').element.value)
    expect(wrapper.get('[role="status"]').text()).toBe('Code in die Zwischenablage kopiert.')
    vi.unstubAllGlobals()
    wrapper.unmount()
  })

  it('markiert den Code, wenn die Zwischenablage nicht verfügbar ist', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('navigator', {})
    const wrapper = mountDialog()
    const select = vi.spyOn(wrapper.get('textarea').element, 'select')
    await wrapper.get('.embed-btn--primary').trigger('click')
    await flush()
    expect(select).toHaveBeenCalled()
    expect(wrapper.get('[role="status"]').text()).toContain('Strg+C')
    vi.unstubAllGlobals()
    wrapper.unmount()
  })

  it('schließt per Button, Escape und Klick auf den Hintergrund', async () => {
    const wrapper = mountDialog()
    await wrapper.get('.embed-modal__close').trigger('click')
    await wrapper.get('[role="dialog"]').trigger('keydown', { key: 'Escape' })
    await wrapper.get('[role="dialog"]').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(3)
    wrapper.unmount()
  })

  it('rendert nichts, solange er geschlossen ist', async () => {
    const wrapper = mountDialog({ visible: false })
    await nextTick()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    wrapper.unmount()
  })
})
