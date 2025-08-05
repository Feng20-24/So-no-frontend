<template>
  <div class="view-container">
    <div class="section">
      <h2 class="section-title">Hồ sơ</h2>
      <div class="content">
        <div class="profile-content">
          <div class="avatar">
            <img :src=avatar alt="Avatar" />
          </div>
          <div class="list-item">
            <div class="info-item">
              <div class="label">Tên người dùng</div>
              <div class="value">{{ name }}</div>
            </div>
            <div class="info-item">
              <div class="label">Email</div>
              <div class="value">{{ email }}</div>
            </div>
            <div class="info-item">
              <div class="label">Số điện thoại</div>
              <div class="value">{{ phone }}</div>
            </div>
          </div>
          
          <div class="stats">
            <div class="stat-item">
              <div class="stat-value color-primary">{{ totalDebts }}</div>
              <div class="stat-label">Khoản nợ</div>
            </div>
            <div class="stat-item">
              <div class="stat-value color-danger">{{ formatCurrency(totalAmount) }}</div>
              <div class="stat-label">Tổng nợ</div>
            </div>
            <div class="stat-item">
              <div class="stat-value color-primary">{{ totalPeople }}</div>
              <div class="stat-label">Người nợ</div>
            </div>
          </div>
          
          <div class="actions">
            <button class="btn bg-primary" @click="showEditForm">Chỉnh sửa hồ sơ</button>
            <button class="btn bg-danger"  @click="logout">Đăng xuất</button>
          </div>
        </div>
      </div>
    </div>

    <Dialog v-model="isEditDialogVisible" title="Chỉnh sửa hồ sơ">
      <ProfileForm
        ref="profileFormRef"
        :user="user"
        @save="handleSaveProfile"
        @cancel="handleCancelEdit"
      />
      <template #footer>
        <div class="dialog-actions">
          <button type="button" class="btn-cancel" @click="handleCancelEdit">Hủy</button>
          <button type="button" class="btn-save" @click="submitProfileForm">Lưu</button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import {computed, ref} from 'vue';
import {useRouter} from 'vue-router';
import { useUserStore} from '../stores/index.js';
import ProfileForm from '../components/ProfileForm.vue';
import Dialog from '../components/Dialog.vue';

const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzUiIHI9IjE1IiBmaWxsPSIjQ0NDIi8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NS45NTQ4IDMxLjQ1NDggNTQuNSA0NSA1NC41SDU1QzY4LjU0NTIgNTQuNSA4MCA2NS45NTQ4IDgwIDgwVjEwMEgyMFY4MFoiIGZpbGw9IiNDQ0MiLz4KPC9zdmc+';

const user = useUserStore();
const router = useRouter();

const avatar = computed(() => user.avatarLink || defaultAvatar);

const name = computed(() => user.name);
const email = computed(() => user.email);
const phone = computed(() => user.phone);
const totalAmount = computed(() => user.getTotalAmount);
const totalPeople = computed(() => user.getTotalPeople);
const totalDebts = computed(() => user.getTotalDebts);

const isEditDialogVisible = ref(false);
const profileFormRef = ref(null);

const formatCurrency = (amount) => {
  const validAmount = Number(amount) || 0;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(validAmount);
};

const showEditForm = () => {
  isEditDialogVisible.value = true;
};

const submitProfileForm = () => {
  if (profileFormRef.value) {
    profileFormRef.value.handleSubmit();
  }
};

const handleSaveProfile = async (formData) => {
  try {
    user.name = formData.name;
    user.email = formData.email;
    user.phone = formData.phoneNumber;
    user.avatarLink = formData.avatar;
    
    await user.updateInfo(formData);
    
    isEditDialogVisible.value = false;
  } catch (error) {
    console.error('Error updating profile:', error);
  }
};

const handleCancelEdit = () => {
  isEditDialogVisible.value = false;
};

const logout = () => {
  user.logout();
  router.push('/auth');
};
</script>

<style scoped>
.profile-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.avatar {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.avatar img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #409eff;
}

.info-item {
  margin-bottom: 12px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.value {
  font-weight: bold;
}

.stats {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.stat-item {
  flex: 1;
  background-color: #fff;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.stat-value {
  font-weight: bold;
  font-size: 18px;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.btn {
  padding: 12px;
  border-radius: 8px;
  border: none;
  font-weight: bold;
  cursor: pointer;
  color: white;
}
</style>
