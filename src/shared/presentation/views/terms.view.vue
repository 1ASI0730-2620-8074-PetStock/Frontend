<script setup>
import { useI18n } from 'vue-i18n';
import LanguageSwitcher from '@/shared/presentation/components/language-switcher.vue';

const { t } = useI18n();

// Each section has a title and a text key in the "terms" block of the locales
const sections = ['use', 'privacy', 'accuracy', 'professional', 'changes'];
</script>

<template>
  <div class="terms-page">
    <header class="terms-top-bar">
      <router-link to="/" class="terms-brand" :aria-label="t('terms.back_aria')">PetStock</router-link>
      <LanguageSwitcher />
    </header>

    <main class="terms-card">
      <h1>{{ t('terms.title') }}</h1>
      <p>{{ t('terms.intro') }}</p>

      <section v-for="section in sections" :key="section" :aria-labelledby="`terms-${section}`">
        <h2 :id="`terms-${section}`">{{ t(`terms.${section}_title`) }}</h2>
        <p>{{ t(`terms.${section}_text`) }}</p>
      </section>

      <router-link to="/" class="terms-back">
        <i class="pi pi-arrow-left" aria-hidden="true"></i> {{ t('terms.back') }}
      </router-link>
    </main>

    <footer class="terms-footer">© 2026 PetStock · Nexora</footer>
  </div>
</template>

<style scoped>
.terms-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 1.5rem;
  box-sizing: border-box;
  background-color: var(--bg-cream);
}

.terms-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 820px;
  margin-bottom: 1.5rem;
}

.terms-brand {
  color: #B44A0A;
  font-size: 1.3rem;
  font-weight: 700;
  text-decoration: none;
}

.terms-card {
  width: 100%;
  max-width: 820px;
  padding: 2rem 2.5rem;
  box-sizing: border-box;
  background: #FFFFFF;
  border: 1px solid #EEDFC8;
  border-radius: 16px;
  color: #2F2019;
  line-height: 1.6;
}

.terms-card h1 {
  margin: 0 0 1rem;
  font-size: 1.8rem;
}

.terms-card h2 {
  margin: 1.5rem 0 0.4rem;
  font-size: 1.1rem;
}

.terms-card p {
  margin: 0;
  color: #4A3A2E;
}

.terms-back {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 2rem;
  color: #B44A0A;
  font-weight: 600;
  text-decoration: none;
}

.terms-footer {
  margin-top: 1.5rem;
  color: #786D65;
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .terms-card {
    padding: 1.5rem;
  }
}
</style>
