<template>
  <Teleport to="body">
    <Transition name="embed">
      <div
        v-if="visible"
        class="embed-overlay ds-app"
        role="dialog"
        aria-modal="true"
        aria-labelledby="embed-dialog-title"
        @click.self="emit('close')"
        @keydown.esc="emit('close')"
      >
        <div class="embed-modal">
          <div class="embed-modal__header">
            <h2 id="embed-dialog-title" class="embed-modal__title">
              <i class="fa-solid fa-code" aria-hidden="true"></i>
              {{ t('embed.title') }}
            </h2>
            <button
              ref="closeRef"
              type="button"
              class="embed-modal__close"
              :aria-label="t('embed.close')"
              :title="t('embed.close')"
              @click="emit('close')"
            >
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>

          <div class="embed-modal__body">
            <p class="embed-modal__intro">{{ t('embed.intro') }}</p>

            <div class="embed-options">
              <label class="embed-field">
                <span class="embed-field__label">{{ t('embed.theme') }}</span>
                <select v-model="theme" class="embed-field__select" data-test="embed-theme">
                  <option value="light">{{ t('embed.themeLight') }}</option>
                  <option value="dark">{{ t('embed.themeDark') }}</option>
                </select>
              </label>
              <label class="embed-field">
                <span class="embed-field__label">{{ t('embed.language') }}</span>
                <select v-model="locale" class="embed-field__select" data-test="embed-locale">
                  <option value="de">{{ t('embed.languageDe') }}</option>
                  <option value="en">{{ t('embed.languageEn') }}</option>
                </select>
              </label>
            </div>

            <label class="embed-field">
              <span class="embed-field__label">{{ t('embed.code') }}</span>
              <textarea
                ref="codeRef"
                class="embed-code"
                readonly
                rows="9"
                spellcheck="false"
                :value="code"
                @focus="$event.target.select()"
              ></textarea>
            </label>

            <div class="embed-actions">
              <button type="button" class="embed-btn embed-btn--primary" @click="copy">
                <i class="fa-solid fa-copy" aria-hidden="true"></i>
                {{ t('embed.copy') }}
              </button>
              <a
                class="embed-btn"
                :href="previewUrl"
                target="_blank"
                rel="noopener"
                :aria-label="t('embed.previewAria')"
              >
                <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                {{ t('embed.preview') }}
              </a>
            </div>
            <p class="embed-status" role="status" aria-live="polite">{{ status }}</p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
  import { computed, nextTick, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { buildEmbedCode, buildEmbedUrl } from './utils/embedCode'

  const props = defineProps({
    visible: { type: Boolean, default: false },
    /** Startwerte: aktuelles Theme und aktuelle Sprache des Players. */
    initialTheme: { type: String, default: 'light' },
    initialLocale: { type: String, default: 'de' },
  })
  const emit = defineEmits(['close'])

  const { t } = useI18n()

  const theme = ref(props.initialTheme)
  const locale = ref(props.initialLocale)
  const status = ref('')
  const closeRef = ref(null)
  const codeRef = ref(null)

  const previewUrl = computed(() => buildEmbedUrl({ theme: theme.value, locale: locale.value }))
  const code = computed(() =>
    buildEmbedCode({
      theme: theme.value,
      locale: locale.value,
      // Titel in der Sprache des eingebetteten Players
      title: t('embed.frameTitle', {}, { locale: locale.value }),
    })
  )

  watch(
    () => props.visible,
    async (open) => {
      if (!open) return
      theme.value = props.initialTheme
      locale.value = props.initialLocale
      status.value = ''
      await nextTick()
      closeRef.value?.focus()
    },
    { immediate: true }
  )

  watch([theme, locale], () => (status.value = ''))

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API fehlt')
      await navigator.clipboard.writeText(code.value)
      status.value = t('embed.copied')
    } catch (err) {
      console.warn('[Musikplayer] Embed-Code nicht kopiert:', err)
      codeRef.value?.select()
      status.value = t('embed.copyFailed')
    }
  }
</script>

<style scoped>
  /* Gleiches Muster wie ShortcutsHelp: Backdrop Schwarz 50 %, kein Blur */
  .embed-overlay {
    position: fixed;
    inset: 0;
    z-index: var(--ds-z-backdrop);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--ds-space-5);
    background: rgba(0, 0, 0, 0.5);
  }

  .embed-modal {
    position: relative;
    z-index: var(--ds-z-dialog);
    width: min(560px, 100%);
    max-height: min(85vh, 85dvh);
    overflow-y: auto;
    border: var(--ds-border-width) solid var(--ds-border-strong);
    border-radius: var(--ds-radius-lg);
    background: var(--ds-surface-1);
    color: var(--ds-text);
    box-shadow: var(--ds-shadow-overlay);
  }

  .embed-modal__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ds-space-3);
    padding: var(--ds-space-4) var(--ds-space-5);
    border-bottom: var(--ds-border-width) solid var(--ds-border);
    background: var(--ds-surface-2);
  }

  .embed-modal__title {
    display: flex;
    align-items: center;
    gap: var(--ds-space-2);
    margin: 0;
    font-size: var(--ds-text-lg);
    font-weight: var(--ds-weight-semibold);
  }

  .embed-modal__title i {
    color: var(--ds-link);
    font-size: var(--ds-icon-sm);
  }

  .embed-modal__close {
    flex-shrink: 0;
    width: var(--ds-control-sm);
    height: var(--ds-control-sm);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: var(--ds-border-width) solid var(--ds-border-strong);
    border-radius: var(--ds-radius-sm);
    background: transparent;
    color: var(--ds-text-2);
    cursor: pointer;
    transition:
      background-color var(--ds-duration) var(--ds-ease),
      color var(--ds-duration) var(--ds-ease);
  }

  .embed-modal__close:hover {
    background: var(--ds-surface-3);
    color: var(--ds-text);
  }

  .embed-modal__body {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-4);
    padding: var(--ds-space-4) var(--ds-space-5) var(--ds-space-5);
  }

  .embed-modal__intro {
    margin: 0;
    color: var(--ds-text-2);
    font-size: var(--ds-text-md);
    line-height: var(--ds-leading);
  }

  .embed-options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ds-space-3);
  }

  .embed-field {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-1);
    min-width: 0;
  }

  .embed-field__label {
    color: var(--ds-text-2);
    font-size: var(--ds-text-sm);
    font-weight: var(--ds-weight-medium);
  }

  .embed-field__select,
  .embed-code {
    width: 100%;
    border: var(--ds-border-width) solid var(--ds-border-strong);
    border-radius: var(--ds-radius-md);
    background: var(--ds-surface-2);
    color: var(--ds-text);
    font-size: var(--ds-text-md);
  }

  .embed-field__select {
    height: var(--ds-control-md);
    padding: 0 var(--ds-space-3);
    font-family: inherit;
  }

  .embed-code {
    padding: var(--ds-space-3);
    font-family: var(--ds-font-mono);
    font-size: var(--ds-text-xs);
    line-height: var(--ds-leading);
    resize: vertical;
    /* Lange URL umbrechen statt horizontal scrollen (mobil) */
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .embed-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-3);
  }

  .embed-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--ds-space-2);
    height: var(--ds-control-md);
    padding: 0 var(--ds-space-4);
    border: var(--ds-border-width) solid var(--ds-border-strong);
    border-radius: var(--ds-radius-md);
    background: var(--ds-surface-2);
    color: var(--ds-text);
    font-family: inherit;
    font-size: var(--ds-text-md);
    font-weight: var(--ds-weight-medium);
    text-decoration: none;
    cursor: pointer;
    transition:
      background-color var(--ds-duration) var(--ds-ease),
      border-color var(--ds-duration) var(--ds-ease);
  }

  .embed-btn:hover {
    background: var(--ds-surface-3);
  }

  .embed-btn--primary {
    border-color: var(--ds-accent-fill);
    background: var(--ds-accent-fill) var(--ds-accent-fill-grad);
    color: var(--ds-on-accent-fill);
  }

  .embed-btn--primary:hover {
    background: var(--ds-accent-fill-hover) var(--ds-accent-fill-grad-hover);
  }

  .embed-modal :is(button, a, select, textarea):focus-visible {
    outline: none;
    box-shadow: var(--ds-focus-ring);
  }

  .embed-status {
    min-height: 1lh;
    margin: 0;
    color: var(--ds-text-2);
    font-size: var(--ds-text-sm);
  }

  @media (max-width: 480px) {
    .embed-overlay {
      padding: var(--ds-space-3);
    }

    .embed-modal__body,
    .embed-modal__header {
      padding-inline: var(--ds-space-4);
    }

    .embed-btn {
      flex: 1 1 100%;
    }
  }

  .embed-enter-active,
  .embed-leave-active,
  .embed-enter-active .embed-modal,
  .embed-leave-active .embed-modal {
    transition:
      opacity var(--ds-duration-slow) var(--ds-ease),
      transform var(--ds-duration-slow) var(--ds-ease);
  }

  .embed-enter-from,
  .embed-leave-to {
    opacity: 0;
  }

  .embed-enter-from .embed-modal,
  .embed-leave-to .embed-modal {
    transform: translateY(8px);
  }
</style>
