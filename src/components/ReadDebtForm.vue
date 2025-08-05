<script setup>
import {computed, nextTick, ref, toRefs, watch} from 'vue';

const props = defineProps({
  debt: {
    type: Object,
    required: true
  }
});

const {description} = toRefs(props.debt);
const editableDescription = ref(props.debt.description || '');

// Keep editableDescription in sync if prop changes
watch(() => props.debt.description, (newVal) => {
  editableDescription.value = newVal || '';
});

// Track if description has changed
const hasDescriptionChanged = computed(() => {
  return editableDescription.value !== (props.debt.description || '');
});

const showTransactionModal = ref(false);
const transactionAmount = ref('');
const transactionDesc = ref('');
const emit = defineEmits(['add-transaction', 'update-description']);

const formatVietnameseNumber = (number) => {
  if (!number) return '';
  return new Intl.NumberFormat('vi-VN').format(number);
};

function openTransactionInput() {
  transactionAmount.value = props.debt.amount || '';
  transactionDesc.value = '';
  showTransactionModal.value = true;
  nextTick(() => {
    const input = document.getElementById('transactionAmountInput');
    if (input) {
      input.focus();
      input.select();
    }
  });
}

function closeTransactionInput() {
  showTransactionModal.value = false;
  transactionAmount.value = '';
  transactionDesc.value = '';
}

function handleTransactionInput(e) {
  const inputValue = e.target.value;
  const numericValue = inputValue.replace(/[^0-9]/g, ''); // Remove all non-numeric characters
  const val = parseInt(numericValue, 10) || 0;
  
  if (val > props.debt.amount) {
    transactionAmount.value = props.debt.amount.toString();
  } else {
    transactionAmount.value = val.toString();
  }
}

function submitTransaction() {
  const amount = parseFloat(transactionAmount.value);
  const maxAmount = props.debt.amount;
  if (!isNaN(amount) && amount > 0 && amount <= maxAmount) {
    emit('add-transaction', {amount, description: transactionDesc.value});
    closeTransactionInput();
  }
}

function submitDescriptionUpdate() {
  emit('update-description', {
    debtId: props.debt.id,
    description: editableDescription.value
  });
}
</script>

<template>
  <form class="read-debt-form">
    <div class="form-group">
      <label for="debtName">Tên khoản nợ</label>
      <input
          id="debtName"
          :value="debt.name"
          disabled
          type="text"
      />
    </div>

    <div class="form-group">
      <label for="debtAmount">Số tiền</label>
      <input
          id="debtAmount"
          :value="formatVietnameseNumber(debt.amount)"
          disabled
          type="text"
      />
    </div>

    <div class="form-group">
      <label for="personName">Người nợ</label>
      <input
          id="personName"
          :value="debt.personName"
          disabled
          type="text"
      />
    </div>

    <div class="form-group">
      <label>Loại khoản nợ</label>
      <div class="radio-group">
        <label class="radio-label">
          <input :checked="!debt.isRecurring" disabled type="radio"/>
          <span>Nợ một lần</span>
        </label>
        <label class="radio-label">
          <input :checked="debt.isRecurring" disabled type="radio"/>
          <span>Nợ định kỳ</span>
        </label>
      </div>
    </div>

    <div v-if="!debt.isRecurring" class="form-group">
      <label for="debtDate">Hạn trả nợ</label>
      <input
          id="debtDate"
          :value="debt.date"
          disabled
          type="date"
      />
    </div>

    <div v-else class="form-group">
      <label for="recurringDay">Ngày trong tháng</label>
      <input
          id="recurringDay"
          :value="debt.recurringDay"
          disabled
          type="number"
      />
    </div>

    <div class="form-group">
      <label>Trạng thái</label>
      <div class="radio-group">
        <label class="radio-label">
          <input :checked="debt.status === 'pending'" disabled type="radio"/>
          <span>Chưa thu</span>
        </label>
        <label class="radio-label">
          <input :checked="debt.status === 'paid'" disabled type="radio"/>
          <span>Đã thu</span>
        </label>
      </div>
    </div>

    <div class="form-group">
      <label for="notes">Ghi chú</label>
      <textarea
          id="notes"
          v-model="editableDescription"
          placeholder="Nhập ghi chú (nếu có)"
          rows="3"
          style="resize: none;"
      ></textarea>
    </div>
    <div class="form-actions form-group">
      <button v-if="!showTransactionModal" type="button" @click="openTransactionInput">Thêm giao dịch</button>
      <button
          v-if="hasDescriptionChanged && !showTransactionModal"
          class="btn-save-description"
          type="button"
          @click="submitDescriptionUpdate"
      >
        Lưu ghi chú
      </button>
    </div>
    <div v-if="showTransactionModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Thêm giao dịch</h3>
        <div class="modal-form-group">
          <label for="transactionAmountInput">Số tiền giao dịch</label>
          <input
              id="transactionAmountInput"
              :value="formatVietnameseNumber(transactionAmount)"
              @input="handleTransactionInput"
              :placeholder="`Nhập số tiền giao dịch (tối đa ${formatVietnameseNumber(debt.amount)})`"
              class="transaction-input"
              type="text"
              style="width: 100%;"
          />
        </div>
        <div class="modal-form-group">
          <label for="transactionDesc">Mô tả giao dịch</label>
            <textarea
              id="transactionDesc"
              v-model="transactionDesc"
              placeholder="Nhập mô tả giao dịch (nếu có)"
              rows="3"
              style="width: 100%; resize: none;"
          ></textarea>
        </div>
        <div class="modal-actions">
          <button :disabled="!transactionAmount || parseInt(transactionAmount) <= 0 || parseInt(transactionAmount) > debt.amount" class="btn-blue" type="button"
                  @click="submitTransaction">
            Xác nhận
          </button>
          <button type="button" @click="closeTransactionInput">Huỷ</button>
        </div>
      </div>
    </div>
  </form>
</template>

<style scoped>
.read-debt-form {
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
  gap: 16px;
  margin-top: 8px;
}

.transaction-input-container {
  width: 100%;
  display: flex;
  gap: 8px;
  align-items: center;
}

.transaction-input {
  width: 200px;
  color: #000;
}

.btn-blue {
  background: #409eff;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-blue:disabled {
  background: #a0cfff;
  cursor: not-allowed;
}

.btn-save-description {
  background: #67c23a;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
  margin-left: 8px;
}

.btn-save-description:hover {
  background: #85ce61;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  border-radius: 8px;
  padding: 24px 20px 20px 20px;
  min-width: 320px;
  max-width: 90vw;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
</style>