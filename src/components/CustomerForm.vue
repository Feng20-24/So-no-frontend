<template>
  <div class="form-overlay" @click="closeForm">
    <div class="form-container" @click.stop>
      <div class="form-header">
        <h3>{{ isEditMode ? 'Chỉnh sửa thông tin' : (customer ? 'Thông tin khách hàng' : 'Thêm khách hàng mới') }}</h3>
        <button class="close-btn" @click="closeForm">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
            <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>
      
      <form @submit.prevent="submitForm" class="customer-form">
        <div class="form-group">
          <label for="name">Họ và tên *</label>
          <input 
            id="name"
            v-model="formData.name"
            type="text" 
            required
            placeholder="Nhập họ và tên"
            class="form-input"
            :disabled="!isEditMode && customer"
          />
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input 
            id="email"
            v-model="formData.email"
            type="email" 
            placeholder="Nhập email"
            class="form-input"
            :disabled="!isEditMode && customer"
          />
        </div>

        <div class="form-group">
          <label for="phoneNumber">Số điện thoại</label>
          <input 
            id="phoneNumber"
            v-model="formData.phoneNumber"
            type="tel" 
            placeholder="Nhập số điện thoại"
            class="form-input"
            :disabled="!isEditMode && customer"
          />
        </div>

        <div class="form-group">
          <label for="citizenId">CMND/CCCD</label>
          <input 
            id="citizenId"
            v-model="formData.citizenId"
            type="text" 
            placeholder="Nhập số CMND/CCCD"
            class="form-input"
            :disabled="!isEditMode && customer"
          />
        </div>

        <div class="form-group">
          <label for="address">Địa chỉ</label>
          <textarea 
            id="address"
            v-model="formData.address"
            placeholder="Nhập địa chỉ"
            class="form-input"
            rows="3"
            :disabled="!isEditMode && customer"
          ></textarea>
        </div>

        <div class="form-actions">
          <button v-if="customer && !isEditMode" type="button" @click="startEdit" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" style="margin-right: 8px;">
              <path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
            </svg>
            Chỉnh sửa
          </button>
          <button v-if="isEditMode" type="button" @click="cancelEdit" class="btn btn-secondary">
            Hủy
          </button>
          <button v-if="!customer || isEditMode" type="submit" class="btn btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Đang lưu...' : (isEditMode ? 'Cập nhật' : 'Lưu') }}
          </button>
          <button v-if="customer && !isEditMode" type="button" @click="closeForm" class="btn btn-secondary">
            Đóng
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import {reactive, ref, watch} from 'vue';
import {customerStore, useUserStore} from '../stores/index.js';

const emit = defineEmits(['close', 'customer-added', 'customer-updated']);

const props = defineProps({
  customer: {
    type: Object,
    default: null
  }
});

const store = customerStore();
const userStore = useUserStore();
const isSubmitting = ref(false);
const isEditMode = ref(false);

const formData = reactive({
  name: '',
  email: '',
  phoneNumber: '',
  citizenId: '',
  address: ''
});

watch(() => props.customer, (newCustomer) => {
  if (newCustomer) {
    formData.name = newCustomer.name || '';
    formData.email = newCustomer.email || '';
    formData.phoneNumber = newCustomer.phoneNumber || '';
    formData.citizenId = newCustomer.citizenId || '';
    formData.address = newCustomer.address || '';
    isEditMode.value = false;
  } else {
    Object.keys(formData).forEach(key => {
      formData[key] = '';
    });
    isEditMode.value = false;
  }
}, { immediate: true });

const closeForm = () => {
  emit('close');
};

const startEdit = () => {
  isEditMode.value = true;
};

const cancelEdit = () => {
  isEditMode.value = false;
  if (props.customer) {
    formData.name = props.customer.name || '';
    formData.email = props.customer.email || '';
    formData.phoneNumber = props.customer.phoneNumber || '';
    formData.citizenId = props.customer.citizenId || '';
    formData.address = props.customer.address || '';
  }
};

const submitForm = async () => {
  if (!formData.name.trim()) {
    alert('Vui lòng nhập họ và tên');
    return;
  }

  isSubmitting.value = true;
  
  try {
    const userId = userStore.id;
    
    if (isEditMode.value && props.customer) {
      const response = await fetch(`http://localhost:8080/customers/${props.customer.id}`, {
        method: 'PATCH',
        headers: useUserStore().getAuthHeaders,
        body: JSON.stringify({
          userId: userId,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone_number: formData.phoneNumber.trim(),
          citizenId: formData.citizenId.trim(),
          address: formData.address.trim(),
          lastUpdate: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        await store.getCustomers();
        isEditMode.value = false;
        emit('customer-updated');
      } else {
        const errorData = await response.json();
        alert(`Lỗi: ${errorData.message || 'Không thể cập nhật khách hàng'}`);
      }
    } else {
      const response = await fetch('http://localhost:8080/customers', {
        method: 'POST',
        headers: useUserStore().getAuthHeaders,
        body: JSON.stringify({
          userId: userId,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone_number: formData.phoneNumber.trim(),
          citizenId: formData.citizenId.trim(),
          address: formData.address.trim(),
          lastUpdate: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        await store.getCustomers();
        
        // Reset form
        Object.keys(formData).forEach(key => {
          formData[key] = '';
        });
        
        emit('customer-added');
        closeForm();
      } else {
        const errorData = await response.json();
        alert(`Lỗi: ${errorData.message || 'Không thể thêm khách hàng'}`);
      }
    }
  } catch (error) {
    console.error('Error saving customer:', error);
    alert('Có lỗi xảy ra khi lưu khách hàng');
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.form-container {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.form-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  color: #666;
  transition: all 0.2s;
}

.close-btn:hover {
  background-color: #f5f5f5;
  color: #333;
}

.customer-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 500;
  color: #333;
  font-size: 0.9rem;
}

.form-input {
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  background-color: #fff;
}

.form-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
}

.form-input:disabled {
  background-color: #f8f9fa;
  color: #6c757d;
  cursor: not-allowed;
  opacity: 0.8;
}

.form-input::placeholder {
  color: #999;
}

textarea.form-input {
  resize: vertical;
  min-height: 80px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 100px;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-primary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f8f9fa;
  color: #333;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  background-color: #e9ecef;
}

@media (max-width: 768px) {
  .form-container {
    width: 95%;
    padding: 20px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
  }
}
</style> 