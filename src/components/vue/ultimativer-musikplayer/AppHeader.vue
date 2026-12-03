<template>
  <header class="app__header">
    <a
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
      <p class="app__tagline">{{ t('hero.subtitle') }}</p>
    </div>
  </header>
</template>

<script setup>
  import { useI18n } from 'vue-i18n'

  /** Landing-Page des Musikplayers (Astro-Base /ultimativer-musikplayer). */
  const LANDING_URL = '/ultimativer-musikplayer/'

  const { t } = useI18n()
</script>
