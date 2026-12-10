<template>
  <header class="app__header" :class="{ 'app__header--embed': embed }">
    <a
      v-if="embed"
      :href="EMBED_HOME_URL"
      class="app__home app__home--embed"
      target="_blank"
      rel="noopener"
      :aria-label="t('nav.embedAria')"
      :title="t('nav.embedAria')"
    >
      <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
      <span class="app__home-label">{{ t('nav.embedLink') }}</span>
    </a>
    <a
      v-else
      :href="LANDING_URL"
      class="app__home"
      :aria-label="t('nav.homeAria')"
      :title="t('nav.homeAria')"
    >
      <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
      <span class="app__home-label">{{ t('nav.home') }}</span>
    </a>
    <div class="brand">
      <!-- prettier-ignore -->
      <h1 id="main-title"><span class="app__title-lead">{{ t('hero.titleAccent') }}</span> <span class="app__title-accent">{{ t('hero.titleMain') }}</span></h1>
    </div>
    <button
      v-if="!embed"
      type="button"
      class="app__embed"
      aria-haspopup="dialog"
      :aria-label="t('embed.buttonAria')"
      :title="t('embed.buttonAria')"
      @click="emit('open-embed')"
    >
      <i class="fa-solid fa-code" aria-hidden="true"></i>
      <span class="app__embed-label">{{ t('embed.button') }}</span>
    </button>
  </header>
</template>

<script setup>
  import { useI18n } from 'vue-i18n'

  defineProps({
    /** Eingebettete Ansicht (iframe auf fremder Domain): Link öffnet kodinitools.com im neuen Tab. */
    embed: { type: Boolean, default: false },
  })
  /** open-embed: Dialog „Player einbetten“ öffnen (nur Player-Seite). */
  const emit = defineEmits(['open-embed'])

  /** Landing-Page des Musikplayers (Astro-Base /ultimativer-musikplayer). */
  const LANDING_URL = '/ultimativer-musikplayer/'
  /** Absolut, weil die Embed-Ansicht auf fremden Seiten läuft. */
  const EMBED_HOME_URL = 'https://kodinitools.com/ultimativer-musikplayer/'

  const { t } = useI18n()
</script>
