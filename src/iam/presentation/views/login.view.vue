<script setup>
import { nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import LoginForm from '../components/login-form.vue';
import AuthStage from '../components/auth-stage.vue';
import PawShelf from '../components/paw-shelf.vue';
import LanguageSwitcher from '@/shared/presentation/components/language-switcher.vue';

const router = useRouter();
const { t } = useI18n();

// State of the paw: filled boxes (0..3), request in progress and a counter that restarts the shake
const level = ref(0);
const busy = ref(false);
const shake = ref(0);

const signedIn = ref(false);
const curtain = ref(null);

// After a successful login the orange screen covers the page for a moment, then the dashboard opens
async function onSuccess() {
  signedIn.value = true;
  await nextTick();
  curtain.value.focus();
  setTimeout(() => router.push('/dashboard'), 1200);
}
</script>

<template>
  <div class="login-layout">
    <a class="skip-link" href="#login-form">{{ t('login.skip') }}</a>

    <AuthStage :level="level" :busy="busy" :shake="shake" :inert="signedIn" />

    <div class="form-panel" :inert="signedIn">
      <div class="top-nav">
        <img src="/font/logo-petstock.png" alt="PetStock" class="top-logo" />
        <LanguageSwitcher />
      </div>

      <main id="login-form" class="form-content" tabindex="-1">
        <LoginForm
          @progress="level = $event"
          @busy="busy = $event"
          @failed="shake++"
          @success="onSuccess"
        />
      </main>
    </div>

    <div v-if="signedIn" ref="curtain" class="success-curtain" role="status" tabindex="-1">
      <PawShelf class="curtain-paw" :level="3" cheer />
      <p class="curtain-title">{{ t('login.success_title') }}</p>
      <p>{{ t('login.success_text') }}</p>
    </div>
  </div>
</template>

<style scoped>
.login-layout {
  display: grid;
  grid-template-columns: 55fr 45fr;
  min-height: 100vh;
  width: 100vw;
  background-color: #FFFFFF;
}

.form-panel {
  display: flex;
  flex-direction: column;
  padding: 1.75rem clamp(1.25rem, 4vw, 3.5rem);
  box-sizing: border-box;
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

/* The logo image has a lot of empty space around it */
.top-logo {
  width: 150px;
  height: auto;
  margin: -14px 0 -14px -42px;
}

.form-content {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-block: 1.5rem;
}

.form-content:focus {
  outline: none;
}

.skip-link {
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 30;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  background-color: #2F2019;
  color: #FFFFFF;
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

.success-curtain {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 0.5rem;
  background-color: #ED6B15;
  color: #2F2019;
  font-family: var(--font-body);
  font-weight: 500;
  text-align: center;
  animation: curtain-in 0.6s ease-out both;
}

.success-curtain:focus {
  outline: none;
}

.success-curtain p {
  margin: 0;
}

.curtain-paw {
  width: min(70vw, 380px);
  height: min(50vh, 460px);
  margin-bottom: 1.25rem;
}

.curtain-title {
  font-family: var(--font-heading);
  font-size: 2.25rem;
  font-weight: 800;
}

@keyframes curtain-in {
  from { clip-path: circle(0% at 25% 50%); }
  to { clip-path: circle(150% at 25% 50%); }
}

@media (prefers-reduced-motion: reduce) {
  .success-curtain {
    animation: none;
  }
}

@media (max-width: 860px) {
  .login-layout {
    display: flex;
    flex-direction: column;
  }

  .top-logo {
    width: 110px;
    margin: -10px 0 -10px -30px;
  }

  /* The band with the paw goes between the top bar and the form */
  .form-panel {
    display: contents;
  }

  .top-nav {
    order: -1;
    padding: 0.75rem 1.25rem;
    box-sizing: border-box;
    max-width: none;
  }

  .form-content {
    padding: 1.5rem 1.25rem 2rem;
  }
}
</style>
