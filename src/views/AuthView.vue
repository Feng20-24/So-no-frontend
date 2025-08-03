<template>
  <div class="auth-view">
    <LoginForm 
      v-if="!showSignup"
      @login="handleLogin"
      @switch-to-signup="showSignup = true"
    />
    <SignupForm 
      v-else
      @signup="handleSignup"
      @switch-to-login="showSignup = false"
    />
    
    <!-- Error Dialog -->
    <Dialog 
      v-model="showErrorDialog" 
      title="Authentication Error"
      :closeOnOverlayClick="true"
    >
      <div class="error-content">
        <div class="error-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">
            <path fill="#f56c6c" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
        
        <h3 class="error-title">{{ errorTitle }}</h3>
        
        <p class="error-message">{{ errorMessage }}</p>
        
        <div class="error-details" v-if="errorDetails">
          <p class="details-label">Additional Information:</p>
          <p class="details-text">{{ errorDetails }}</p>
        </div>
      </div>
      
      <template #footer>
        <button class="btn-close" @click="closeErrorDialog">
          Close
        </button>
        <button class="btn-retry" @click="handleRetry">
          Try Again
        </button>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user.js'
import LoginForm from '../components/LoginForm.vue'
import SignupForm from '../components/SignupForm.vue'
import Dialog from '../components/Dialog.vue'

const router = useRouter()
const userStore = useUserStore()
const showSignup = ref(false)

// Error dialog state
const showErrorDialog = ref(false)
const errorTitle = ref('')
const errorMessage = ref('')
const errorDetails = ref('')
const lastAction = ref(null)

const showError = (title, message, details = '') => {
  errorTitle.value = title
  errorMessage.value = message
  errorDetails.value = details
  showErrorDialog.value = true
}

const closeErrorDialog = () => {
  showErrorDialog.value = false
  errorTitle.value = ''
  errorMessage.value = ''
  errorDetails.value = ''
  lastAction.value = null
}

const handleRetry = () => {
  closeErrorDialog()
  if (lastAction.value) {
    lastAction.value()
  }
}

const handleLogin = async (credentials) => {
  lastAction.value = () => handleLogin(credentials)
  
  try {
    console.log('Login attempt:', credentials)
    
    await userStore.login(credentials)
    
    // Redirect to the main app after successful login
    console.log('Login successful, navigating to /app/debts')
    await router.push('/app/debts')
    console.log('Navigation successful')
    
  } catch (error) {
    console.error('Login failed:', error)
    
    // Determine error type and show appropriate message
    let title = 'Login Failed'
    let message = 'Unable to log in. Please check your credentials and try again.'
    let details = ''
    
    if (error.message.includes('Incorrect email or password')) {
      message = 'Invalid email or password. Please check your credentials and try again.'
    } else if (error.message.includes('Network')) {
      title = 'Connection Error'
      message = 'Unable to connect to the server. Please check your internet connection.'
      details = 'Make sure the backend server is running and accessible.'
    } else if (error.message.includes('timeout')) {
      title = 'Request Timeout'
      message = 'The request took too long to complete. Please try again.'
    } else {
      details = error.message
    }
    
    showError(title, message, details)
  }
}

const handleSignup = async (credentials) => {
  lastAction.value = () => handleSignup(credentials)
  
  try {
    console.log('Signup attempt:', credentials)
    
    await userStore.signup(credentials)
    
    // Redirect to the main app after successful signup
    console.log('Signup successful, navigating to /app/debts')
    await router.push('/app/debts')
    console.log('Navigation successful')
    
  } catch (error) {
    console.error('Signup failed:', error)
    
    // Determine error type and show appropriate message
    let title = 'Signup Failed'
    let message = 'Unable to create your account. Please try again.'
    let details = ''
    
    if (error.message.includes('User already exists')) {
      title = 'Account Already Exists'
      message = 'An account with this email already exists. Please try logging in instead.'
    } else if (error.message.includes('Email and password are required')) {
      title = 'Missing Information'
      message = 'Please provide both email and password to create your account.'
    } else if (error.message.includes('Network')) {
      title = 'Connection Error'
      message = 'Unable to connect to the server. Please check your internet connection.'
      details = 'Make sure the backend server is running and accessible.'
    } else if (error.message.includes('timeout')) {
      title = 'Request Timeout'
      message = 'The request took too long to complete. Please try again.'
    } else {
      details = error.message
    }
    
    showError(title, message, details)
  }
}
</script>

<style scoped>
.auth-view {
  width: 100%;
  height: 100vh;
}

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

.error-details {
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 6px;
  padding: 12px;
  margin-top: 16px;
  text-align: left;
}

.details-label {
  color: #f56c6c;
  font-weight: 600;
  font-size: 14px;
  margin: 0 0 8px 0;
}

.details-text {
  color: #606266;
  font-size: 14px;
  line-height: 1.4;
  margin: 0;
  word-break: break-word;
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

.btn-retry {
  background-color: #409eff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin-left: 8px;
}

.btn-retry:hover {
  background-color: #3a8ee6;
}
</style> 