<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  user: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['save', 'cancel']);

// Form data
const formData = ref({
  name: props.user.name || '',
  email: props.user.email || '',
  phone: props.user.phone || '',
  avatar: props.user.avatar || ''
});

// Validation state
const errors = ref({});

// Computed properties for validation
const isFormValid = computed(() => {
  return formData.value.name.trim() !== '' && 
         formData.value.email.trim() !== '' && 
         formData.value.phone.trim() !== '';
});

// Validation functions
const validateName = () => {
  if (!formData.value.name.trim()) {
    errors.value.name = 'Tên người dùng không được để trống';
  } else {
    delete errors.value.name;
  }
};

const validateEmail = () => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formData.value.email.trim()) {
    errors.value.email = 'Email không được để trống';
  } else if (!emailRegex.test(formData.value.email)) {
    errors.value.email = 'Email không hợp lệ';
  } else {
    delete errors.value.email;
  }
};

const validatePhone = () => {
  const phoneRegex = /^[0-9+\-\s()]+$/;
  if (!formData.value.phone.trim()) {
    errors.value.phone = 'Số điện thoại không được để trống';
  } else if (!phoneRegex.test(formData.value.phone)) {
    errors.value.phone = 'Số điện thoại không hợp lệ';
  } else {
    delete errors.value.phone;
  }
};

// Handle file upload
const handleAvatarChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      formData.value.avatar = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

// Form submission
const handleSubmit = () => {
  // Validate all fields
  validateName();
  validateEmail();
  validatePhone();
  
  if (isFormValid.value && Object.keys(errors.value).length === 0) {
    emit('save', formData.value);
  }
};

const handleCancel = () => {
  emit('cancel');
};

// Expose methods to parent component
defineExpose({
  handleSubmit
});
</script>

<template>
  <form class="profile-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="avatar">Ảnh đại diện</label>
      <div class="avatar-upload">
        <img 
          :src="formData.avatar || '../assets/avatar-placeholder.png'" 
          alt="Avatar" 
          class="avatar-preview"
        />
        <input
          id="avatar"
          type="file"
          accept="image/*"
          @change="handleAvatarChange"
          class="avatar-input"
        />
        <label for="avatar" class="avatar-label">Chọn ảnh</label>
      </div>
    </div>

    <div class="form-group">
      <label for="userName">Tên người dùng</label>
      <input
        id="userName"
        v-model="formData.name"
        type="text"
        placeholder="Nhập tên người dùng"
        @blur="validateName"
      />
      <span v-if="errors.name" class="error-message">{{ errors.name }}</span>
    </div>

    <div class="form-group">
      <label for="userEmail">Email</label>
      <input
        id="userEmail"
        v-model="formData.email"
        type="email"
        placeholder="Nhập email"
        @blur="validateEmail"
      />
      <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
    </div>

    <div class="form-group">
      <label for="userPhone">Số điện thoại</label>
      <input
        id="userPhone"
        v-model="formData.phone"
        type="tel"
        placeholder="Nhập số điện thoại"
        @blur="validatePhone"
      />
      <span v-if="errors.phone" class="error-message">{{ errors.phone }}</span>
    </div>
  </form>
</template>

<style scoped>
.profile-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

label {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
}

input, select, textarea {
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s;
  font-family: inherit;
}

input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: #409eff;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}

.avatar-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #409eff;
}

.avatar-input {
  display: none;
}

.avatar-label {
  background: #409eff;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

.avatar-label:hover {
  background: #337ecc;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

.btn-cancel {
  background: #909399;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-cancel:hover {
  background: #73767a;
}

.btn-save {
  background: #409eff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-save:hover:not(:disabled) {
  background: #337ecc;
}

.btn-save:disabled {
  background: #a0cfff;
  cursor: not-allowed;
}
</style>
