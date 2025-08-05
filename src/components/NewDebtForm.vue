<template>
  <form @submit.prevent="submitForm" class="new-debt-form">
    <div class="form-group">
      <label for="debtName">Tên khoản nợ</label>
      <input 
        type="text" 
        id="debtName" 
        v-model="form.name" 
        required 
        placeholder="Nhập tên khoản nợ"
      />
    </div>
    
    <div class="form-group">
      <label for="debtAmount">Số tiền</label>
      <input 
        type="text" 
        id="debtAmount" 
        :value="formattedAmount"
        @input="handleAmountInput"
        required 
        placeholder="Nhập số tiền"
      />
    </div>
    
    <div class="form-group">
      <label for="personName">Người nợ</label>
      <select id="personName" v-model="form.personSelection" required>
        <option value="new">Mới</option>
        <option v-for="person in people" :key="person.id" :value="person.name">
          {{ person.name }}
        </option>
      </select>
    </div>
    
    <div class="form-group" v-if="form.personSelection === 'new'">
      <label for="newPersonName">Tên người nợ mới</label>
      <input 
        type="text" 
        id="newPersonName" 
        v-model="form.newPersonName" 
        required 
        placeholder="Nhập tên người nợ mới"
      />
    </div>
    
    <div class="form-group">
      <label>Loại khoản nợ</label>
      <div class="radio-group">
        <label class="radio-label">
          <input type="radio" v-model="form.isRecurring" :value="false" />
          <span>Nợ một lần</span>
        </label>
        <label class="radio-label">
          <input type="radio" v-model="form.isRecurring" :value="true" />
          <span>Nợ định kỳ</span>
        </label>
      </div>
    </div>
    
    <div v-if="!form.isRecurring" class="form-group">
      <label for="debtDate">Hạn trả nợ</label>
      <input 
        type="date" 
        id="debtDate" 
        v-model="form.date" 
        required
      />
    </div>
    
    <div v-else class="form-group">
      <label for="recurringDay">Ngày trong tháng</label>
      <input 
        type="number" 
        id="recurringDay" 
        v-model="form.recurringDay" 
        required 
        min="1" 
        max="31"
        placeholder="Nhập ngày trong tháng"
      />
    </div>
    
    <div class="form-group">
      <label>Trạng thái</label>
      <div class="radio-group">
        <label class="radio-label">
          <input v-model="form.status" type="radio" value="unpaid"/>
          <span>Chưa thu</span>
        </label>
        <label class="radio-label">
          <input v-model="form.status" disabled type="radio" value="paid"/>
          <span>Đã thu</span>
        </label>
      </div>
    </div>
    
    <div class="form-group">
      <label for="notes">Ghi chú</label>
      <textarea
        id="notes"
        v-model="form.notes"
        rows="3"
        placeholder="Nhập ghi chú (nếu có)"
      ></textarea>
    </div>
  </form>
</template>

<script setup>
import {reactive, computed} from 'vue';

const props = defineProps({
  people: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['submit', 'cancel']);

const form = reactive({
  name: '',
  amount: 0,
  personSelection: 'new',
  newPersonName: '',
  isRecurring: false,
  date: new Date().toISOString().split('T')[0],
  recurringDay: 1,
  status: 'unpaid',
  notes: ''
});

const formattedAmount = computed(() => {
  return formatVietnameseNumber(form.amount);
});

const submitForm = () => {
  const personName = form.personSelection === 'new' ? form.newPersonName : form.personSelection;
  
  const formData = { 
    ...form,
    personName
  };
  
  // Remove the temporary fields used for UI
  delete formData.personSelection;
  delete formData.newPersonName;
  
  emit('submit', formData);
};

const formatVietnameseNumber = (number) => {
  if (!number) return '';
  return new Intl.NumberFormat('vi-VN').format(number);
};

const handleAmountInput = (event) => {
  const inputValue = event.target.value;
  const numericValue = inputValue.replace(/[^0-9]/g, '');
  form.amount = parseInt(numericValue, 10) || 0;
};
</script>

<style scoped>
.new-debt-form {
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

.radio-group {
  display: flex;
  gap: 16px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
</style>
