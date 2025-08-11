<template>
  <div class="auth-view">
    <LoginForm
        v-if="!showSignup"
        @login="handleLogin"
        @switch-to-signup="switchToSignup"
    />
    <SignupForm
        v-else
        @signup="handleSignup"
        @switch-to-login="switchToLogin"
    />

    <!-- Error Dialog -->
    <Dialog
        v-model="errorDialog.show"
        title="Authentication Error"
        :closeOnOverlayClick="true"
    >
      <template #default>
        <div class="error-content">
          <ErrorIcon />
          <h3 class="error-title">{{ errorDialog.title }}</h3>
          <p class="error-message">{{ errorDialog.message }}</p>
        </div>
      </template>

      <template #footer>
        <button class="btn-close" @click="closeErrorDialog">Close</button>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user.js'
import LoginForm from '../components/LoginForm.vue'
import SignupForm from '../components/SignupForm.vue'
import Dialog from '../components/Dialog.vue'

const ErrorIcon = {
  template: `
    <div class="error-icon">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">
        <path fill="#f56c6c" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
      </svg>
    </div>
  `
}

const router = useRouter()
const userStore = useUserStore()
const showSignup = ref(false)

const errorDialog = reactive({
  show: false,
  title: '',
  message: ''
})

const lastAction = ref(null)

const showError = (title, message) => {
  errorDialog.title = title
  errorDialog.message = message
  errorDialog.show = true
}

const closeErrorDialog = () => {
  errorDialog.show = false
  errorDialog.title = ''
  errorDialog.message = ''
  lastAction.value = null
}

// Helper function for error messages
function parseError(error, context) {
  const errMsg = error.message || ''
  let title = `${context} Failed`
  let message = `Unable to complete ${context.toLowerCase()}. Please try again.`

  if (context === 'Login') {
    if (errMsg.includes('Incorrect email or password')) {
      message = 'Invalid email or password. Please check your credentials and try again.'
    }
  } else if (context === 'Signup') {
    if (errMsg.includes('User already exists')) {
      title = 'Account Already Exists'
      message = 'An account with this email already exists. Please try logging in instead.'
    } else if (errMsg.includes('Email and password are required')) {
      title = 'Missing Information'
      message = 'Please provide both email and password to create your account.'
    }
  }

  if (errMsg.includes('Network')) {
    title = 'Connection Error'
    message = 'Unable to connect to the server. Please check your internet connection.'
  } else if (errMsg.includes('timeout')) {
    title = 'Request Timeout'
    message = 'The request took too long to complete. Please try again.'
  }

  return { title, message }
}

// Event handlers for switching views
function switchToSignup() {
  showSignup.value = true
}

function switchToLogin() {
  showSignup.value = false
}

const handleLogin = async (credentials) => {
  lastAction.value = () => handleLogin(credentials)
  try {
    await userStore.login(credentials)
    await router.push('/app/debts')
  } catch (error) {
    const { title, message } = parseError(error, 'Login')
    showError(title, message)
  }
}

const handleSignup = async (credentials) => {
  lastAction.value = () => handleSignup(credentials)
  try {
    await userStore.signup(credentials)
    await router.push('/app/debts')
  } catch (error) {
    const { title, message } = parseError(error, 'Signup')
    showError(title, message)
  }
}
</script>

<style scoped>
.auth-view {
  width: 100%;
  height: 100vh;
}

/* Error Dialog styles remain the same */
.error-content {
  text-align: center;
  padding: 20px 0;
}

.error-icon {
  margin-bottom: 16px;
}

.error-title {
  color: #f56c6c;
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 12px 0;
}

.error-message {
  color: #606266;
  font-size: 16px;
  line-height: 1.5;
  margin: 0 0 16px 0;
}

.btn-close {
  background-color: #909399;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-close:hover {
  background-color: #82848a;
}
</style>