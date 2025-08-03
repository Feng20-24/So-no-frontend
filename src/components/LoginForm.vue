<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">Login</h2>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="identifier" class="form-label">Email or Phone Number</label>
          <input
            id="identifier"
            v-model="form.identifier"
            type="text"
            class="form-input"
            :class="{ 'error': errors.identifier }"
            placeholder="Enter your email or phone number"
            @blur="validateIdentifier"
          />
          <span v-if="errors.identifier" class="error-message">{{ errors.identifier }}</span>
        </div>

        <div class="form-group">
          <label for="password" class="form-label">Password</label>
          <div class="password-input-container">
            <input
              id="password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'new-password'"
              class="form-input"
              :class="{ 'error': errors.password }"
              placeholder="Enter your password"
              @blur="validatePassword"
            />
            <button
              type="button"
              class="password-toggle"
              @click="togglePassword"
            >
              <span v-if="showPassword">👁️</span>
              <span v-else>👁️‍🗨️</span>
            </button>
          </div>
          <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-submit">
            Login
          </button>
        </div>

        <div class="form-footer">
          <p class="signup-link">
            Don't have an account? 
            <a href="#" @click.prevent="$emit('switch-to-signup')">Sign up</a>
          </p>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LoginForm',
  data() {
    return {
      form: {
        identifier: '',
        password: ''
      },
      errors: {
        identifier: '',
        password: ''
      },
      showPassword: false
    }
  },
  methods: {
    validateIdentifier() {
      const { identifier } = this.form
      this.errors.identifier = ''

      if (!identifier.trim()) {
        this.errors.identifier = 'Email or phone number is required'
        return false
      }

      // Check if it's an email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      // Check if it's a phone number (basic validation)
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/

      if (!emailRegex.test(identifier) && !phoneRegex.test(identifier.replace(/\s/g, ''))) {
        this.errors.identifier = 'Please enter a valid email or phone number'
        return false
      }

      return true
    },

    validatePassword() {
      const { password } = this.form
      this.errors.password = ''

      if (!password) {
        this.errors.password = 'Password is required'
        return false
      }

      if (password.length < 6) {
        this.errors.password = 'Password must be at least 6 characters'
        return false
      }

      return true
    },

    togglePassword() {
      this.showPassword = !this.showPassword
    },

    async handleLogin() {
      // Clear previous errors
      this.errors = {
        identifier: '',
        password: ''
      }

      // Validate form
      const isIdentifierValid = this.validateIdentifier()
      const isPasswordValid = this.validatePassword()

      if (!isIdentifierValid || !isPasswordValid) {
        return
      }

      // Emit login event with form data
      this.$emit('login', {
        identifier: this.form.identifier.trim(),
        password: this.form.password
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.login-title {
  text-align: center;
  color: #303133;
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 32px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-label {
  font-weight: 500;
  color: #606266;
  margin-bottom: 8px;
  font-size: 14px;
}

.form-input {
  padding: 12px 16px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  background-color: #fff;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

.form-input.error {
  border-color: #f56c6c;
}

.form-input.error:focus {
  box-shadow: 0 0 0 3px rgba(245, 108, 108, 0.1);
}

.password-input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.password-toggle {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  color: #909399;
  padding: 4px;
}

.password-toggle:hover {
  color: #606266;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}

.form-actions {
  margin-top: 8px;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #409eff 0%, #3a8ee6 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-submit:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.form-footer {
  text-align: center;
  margin-top: 24px;
}

.signup-link {
  color: #606266;
  font-size: 14px;
}

.signup-link a {
  color: #409eff;
  text-decoration: none;
  font-weight: 500;
}

.signup-link a:hover {
  text-decoration: underline;
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px;
    margin: 16px;
  }
  
  .login-title {
    font-size: 24px;
  }
}
</style>
