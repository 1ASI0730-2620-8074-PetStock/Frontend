<script setup>
import { useI18n } from 'vue-i18n';
import PawShelf from './paw-shelf.vue';

// Orange panel of the login and register views: headline, paw of crates and subline
defineProps({
  level: { type: Number, default: 0 },
  busy: { type: Boolean, default: false },
  shake: { type: Number, default: 0 }
});

const { t } = useI18n();
</script>

<template>
  <section class="auth-stage">
    <p class="stage-headline">
      <span>{{ t('login.headline_1') }}</span>
      <span>{{ t('login.headline_2') }}</span>
    </p>
    <PawShelf class="stage-paw" :level="level" :busy="busy" :shake="shake" />
    <p class="stage-subline">{{ t('login.subline') }}</p>
  </section>
</template>

<style scoped>
.auth-stage {
  position: sticky;
  top: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 1.25rem;
  height: 100vh;
  min-height: 560px;
  padding: clamp(1.75rem, 4vw, 4rem);
  box-sizing: border-box;
  overflow: hidden;
  container-type: inline-size;
  background-color: #ED6B15;
  color: #2F2019;
}

.stage-headline {
  margin: 0;
  font-family: var(--font-heading);
  font-size: clamp(2rem, 8.5cqi, 5.5rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.03em;
}

.stage-headline span {
  display: block;
}

.stage-paw {
  width: 100%;
  height: 100%;
  min-height: 0;
}

.stage-subline {
  margin: 0;
  font-family: var(--font-body);
  font-size: 1.1rem;
  font-weight: 500;
}

/* On small screens the stage becomes a band above the form */
@media (max-width: 860px) {
  .auth-stage {
    position: relative;
    grid-template-columns: 1fr 38%;
    grid-template-rows: auto auto;
    align-content: center;
    gap: 0.5rem 0.75rem;
    height: auto;
    min-height: 0;
    padding: 1.25rem;
  }

  .stage-headline {
    align-self: end;
    font-size: clamp(1.4rem, 7.5cqi, 3rem);
  }

  .stage-paw {
    grid-area: 1 / 2 / 3 / 3;
    align-self: center;
    height: auto;
    aspect-ratio: 524 / 650;
  }

  .stage-subline {
    align-self: start;
    font-size: 0.9rem;
  }
}
</style>
