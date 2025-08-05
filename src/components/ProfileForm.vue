<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  user: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['save', 'cancel']);

const formData = ref({
  name: props.user.name || '',
  email: props.user.email || '',
  phone: props.user.phone || '',
  avatar: props.user.avatarLink || ''
});

const errors = ref({});
const avatarPreview = ref(null);

const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzUiIHI9IjE1IiBmaWxsPSIjQ0NDIi8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NS45NTQ4IDMxLjQ1NDggNTQuNSA0NSA1NC41SDU1QzY4LjU0NTIgNTQuNSA4MCA2NS45NTQ4IDgwIDgwVjEwMEgyMFY4MFoiIGZpbGw9IiNDQ0MiLz4KPC9zdmc+';

const currentAvatar = computed(() => {
  if (avatarPreview.value) {
    return avatarPreview.value;
  }
  return props.user.avatarLink || defaultAvatar;
});

const hasNewAvatar = computed(() => {
  return avatarPreview.value !== null && formData.value.avatar !== props.user.avatarLink;
});

const isFormValid = computed(() => {
  return formData.value.name.trim() !== '' && 
         formData.value.email.trim() !== '' && 
         formData.value.phone.trim() !== '';
});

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

const handleAvatarChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      formData.value.avatar = e.target.result;
    };
    reader.readAsDataURL(file);
    avatarPreview.value = URL.createObjectURL(file);
    console.log('data avatar:', formData.value.avatar);
  }
};

const handleSubmit = () => {
  validateName();
  validateEmail();
  validatePhone();

  if (isFormValid.value && Object.keys(errors.value).length === 0) {
    const submitData = {
      name: formData.value.name,
      email: formData.value.email,
      phoneNumber: formData.value.phone,
      avatar: formData.value.avatar,
    };

    console.log(submitData);

    emit('save', submitData);
  }
};

const handleCancel = () => {
  avatarPreview.value = null;
  emit('cancel');
};

watch(() => props.user, (newUser) => {
  formData.value = {
    name: newUser.name || '',
    email: newUser.email || '',
    phone: newUser.phone || '',
    avatar: newUser.avatarLink || ''
  };
  avatarPreview.value = null;
}, { immediate: true });

defineExpose({
  handleSubmit
});
</script>

<template>
  <form class="profile-form" @submit.prevent="handleSubmit" enctype="multipart/form-data">
    <div class="form-group">
      <label for="avatar">Ảnh đại diện</label>
      <div class="avatar-upload">
        <div class="avatar-container">
          <img 
            :src="currentAvatar"
            alt="Avatar" 
            class="avatar-preview"
          />
          <div v-if="hasNewAvatar" class="avatar-indicator">
            <span class="indicator-text">New</span>
          </div>
        </div>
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

.avatar-container {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #409eff;
}

.avatar-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-indicator {
  position: absolute;
  top: 0;
  right: 0;
  background-color: #409eff;
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  border: 2px solid white;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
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
