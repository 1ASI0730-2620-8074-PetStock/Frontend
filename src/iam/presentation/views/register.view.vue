<script setup>
import RegisterForm from '../components/register-form.vue';
import AuthStage from '../components/auth-stage.vue';
import LanguageSwitcher from '@/shared/presentation/components/language-switcher.vue';
</script>

<template>
  <div class="register-layout">
    <!-- Same orange panel as the login, with the paw already full -->
    <AuthStage :level="3" />

    <div class="form-panel">
      <div class="top-nav">
        <img src="/font/logo-petstock.png" alt="PetStock" class="top-logo" />
        <LanguageSwitcher />
      </div>

      <main class="form-content">
        <RegisterForm />
      </main>
    </div>
  </div>
</template>

<style scoped>
.register-layout {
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
  max-width: 420px;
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

@media (max-width: 860px) {
  .register-layout {
    display: flex;
    flex-direction: column;
  }

  /* The band with the paw goes between the top bar and the form */
  .form-panel {
    display: contents;
  }

  .top-nav {
    order: -1;
    max-width: none;
    padding: 0.75rem 1.25rem;
    box-sizing: border-box;
  }

  .top-logo {
    width: 110px;
    margin: -10px 0 -10px -30px;
  }

  .form-content {
    padding: 1.5rem 1.25rem 2rem;
  }
}
</style>
