<script setup>
import { reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useIdentityStore } from '../../application/identity.store.js';

// The login view uses these events to animate the paw of crates
const emit = defineEmits(['progress', 'busy', 'failed', 'success']);

const identityStore = useIdentityStore();
const { t } = useI18n();

const form = reactive({
  email: '',
  password: '',
  remember: false
});

const isLoading = ref(false);
const errorMessage = ref('');

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

// Filled boxes of the paw: 1 when the email has an @, 2 when it is complete, 3 with the password
watch(() => [form.email, form.password], () => {
  errorMessage.value = '';
  let level = 0;
  if (form.email.includes('@')) level = 1;
  if (isValidEmail(form.email)) level = form.password ? 3 : 2;
  emit('progress', level);
});

const submitLogin = async () => {
  if (!form.email || !form.password) {
    errorMessage.value = t('login.error_required');
    emit('failed');
    return;
  }

  if (!isValidEmail(form.email)) {
    errorMessage.value = t('login.error_email_format');
    emit('failed');
    return;
  }

  isLoading.value = true;
  errorMessage.value = '';
  emit('busy', true);

  try {
    const success = await identityStore.login({
      email: form.email,
      password: form.password
    });

    if (success) {
      emit('success');
    } else {
      errorMessage.value = identityStore.errors[0] || t('login.error_invalid_credentials');
      emit('failed');
    }
  } catch (err) {
    errorMessage.value = t('login.error_unexpected');
    emit('failed');
  } finally {
    isLoading.value = false;
    emit('busy', false);
  }
};
</script>

<template>
  <div class="login-form-container">
    <!-- Encabezado del formulario -->
    <div class="form-header">
      <h1 class="welcome-title">{{ $t('login.welcome') }}</h1>
      <p class="welcome-lead">{{ $t('login.lead') }}</p>
    </div>

    <!-- Formulario de Login -->
    <!-- novalidate: the form shows its own translated messages instead of the browser ones -->
    <form @submit.prevent="submitLogin" class="auth-form" novalidate>
      <div v-if="errorMessage" class="error-banner" role="alert">
        <i class="pi pi-exclamation-circle" aria-hidden="true"></i>
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Campo Correo -->
      <div class="field-group">
        <label for="email" class="field-label">{{ $t('login.email_label') }}</label>
        <pv-icon-field iconPosition="left" class="w-full">
          <pv-input-icon class="pi pi-envelope input-icon" />
          <pv-input-text
              id="email"
              v-model="form.email"
              type="email"
              :placeholder="$t('login.email_placeholder')"
              class="w-full"
              required
          />
        </pv-icon-field>
      </div>

      <!-- Campo Contraseña -->
      <div class="field-group">
        <div class="label-row">
          <label for="password" class="field-label">{{ $t('login.password_label') }}</label>
          <a href="#" class="forgot-link">{{ $t('login.forgot_password') }}</a>
        </div>
        <pv-icon-field iconPosition="left" class="w-full">
          <pv-input-icon class="pi pi-lock input-icon" />
          <pv-password
              input-id="password"
              v-model="form.password"
              :placeholder="$t('login.password_placeholder')"
              :feedback="false"
              toggleMask
              class="w-full"
              inputClass="w-full"
              required
          />
        </pv-icon-field>
      </div>

      <!-- Mantener sesión -->
      <div class="remember-group">
        <pv-checkbox input-id="remember" v-model="form.remember" :binary="true" />
        <label for="remember" class="remember-label">{{ $t('login.remember_me') }}</label>
      </div>

      <!-- Botón Iniciar Sesión -->
      <pv-button
          type="submit"
          :loading="isLoading"
          class="submit-btn"
          :label="$t('login.submit_button')"
      />
    </form>

    <!-- Separador y Botones Sociales -->
    <div class="divider-container">
      <span class="divider-line"></span>
      <span class="divider-text">{{ $t('login.divider_text') }}</span>
      <span class="divider-line"></span>
    </div>

    <div class="social-buttons">
      <pv-button type="button" class="social-btn" icon="pi pi-google" :label="$t('login.social_google')" />
      <pv-button type="button" class="social-btn" icon="pi pi-facebook" :label="$t('login.social_facebook')" />
    </div>

    <div class="register-footer">
      <span>{{ t('login.register_prompt') }} </span>
      <router-link to="/register" class="register-link">{{ t('login.register_link') }}</router-link>
    </div>

    <div class="legal-footer">
      <span>🔒 {{ $t('login.encrypted_connection') }}</span>
      <span>•</span>
      <a href="#">{{ $t('login.help_center') }}</a>
      <span>•</span>
      <router-link to="/terms" :aria-label="$t('terms.read_aria')">{{ $t('login.terms') }}</router-link>
    </div>
  </div>
</template>

<style scoped>
.login-form-container {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-header {
  margin-bottom: 0.25rem;
}

.welcome-title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 1.75rem;
  font-weight: 700;
  color: #2F2019;
}

.welcome-lead {
  margin: 0.35rem 0 0;
  font-size: 0.92rem;
  color: #6A5A4E;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 0.9rem;
  border-radius: 10px;
  background-color: #FDECEA;
  color: #B42318;
  font-size: 0.85rem;
}

/* Estilos de botones y campos */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

/* Inputs take the whole width and leave room for the icon on the left */
.field-group :deep(.p-iconfield),
.field-group :deep(.p-password),
.field-group :deep(.p-inputtext) {
  width: 100%;
}

/* style.css sets the padding of every input with !important */
.field-group :deep(.p-iconfield .p-inputtext) {
  padding-left: 2.5rem !important;
}

.label-row {
  display: flex;
  justify-content: space-between;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #2F2019;
}

.forgot-link {
  font-size: 0.75rem;
  color: #B44A0A;
  text-decoration: none;
}

.remember-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.remember-label {
  font-size: 0.8rem;
  color: #2F2019;
}

.submit-btn {
  background-color: #B44A0A !important;
  border: none !important;
  border-radius: 12px !important;
  padding: 0.8rem !important;
  font-weight: 700 !important;
  color: #ffffff !important;
}

.divider-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.divider-line {
  flex: 1;
  height: 1px;
  background-color: #E5D0B1;
}

.divider-text {
  font-size: 0.68rem;
  font-weight: 700;
  color: #786D65;
}

.social-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.social-btn {
  background-color: #F8F5EF !important;
  border: 1px solid #E5D0B1 !important;
  color: #2F2019 !important;
  border-radius: 10px !important;
}

.register-footer, .legal-footer {
  text-align: center;
  font-size: 0.75rem;
  color: #786D65;
}

.register-link {
  color: #B44A0A;
  font-weight: 700;
  text-decoration: none;
}

.legal-footer {
  display: flex;
  justify-content: center;
  gap: 0.4rem;
}

.legal-footer a {
  color: #6A5A4E;
}
</style>