<template>
  <div class="view-container">
    <div class="section">
      <h2 class="section-title">Khoản nợ</h2>

      <div class="sort-controls">
        <label>Sắp xếp:</label>
        <select v-model="sortKey">
          <option value="status">Trạng thái</option>
          <option value="amount">Số tiền</option>
          <option value="isRecurring">Lặp lại</option>
        </select>
        <button @click="toggleSortOrder" class="sort-order-btn">
          {{ sortOrder === 'asc' ? '▲' : '▼' }}
        </button>
      </div>

      <div class="content">
        <p v-if="sortedDebts.length === 0" class="empty-state">
          Chưa có khoản nợ nào
        </p>
        <div v-else class="item-list">
          <div
              v-for="debt in sortedDebts"
              :key="debt.id"
              :class="{ 'border-left-primary': debt.isRecurring }"
              class="list-item"
              @click="openDebtDetail(debt)"
          >
            <div class="item-info">
              <div class="item-name">{{ debt.name }}</div>
              <div class="item-amount color-danger">{{ formatCurrency(debt.amount) }}</div>
            </div>
            <div class="item-meta">
              <div>{{ debt.customerName }}</div>
              <div v-if="debt.isRecurring" class="color-primary repeat">
                <RecurringIcon />
                <span>Hàng tháng (Ngày {{ debt.recurringDay }})</span>
              </div>
              <div v-else>{{ formatDate(debt.date) }}</div>
            </div>
            <div class="status-badge" :class="getStatusClass(debt.status)">
              {{ getStatusText(debt.status) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <FloatingActionButton @click="openNewDebtForm" />

    <Dialog v-model="dialogs.newDebt" title="Tạo khoản nợ mới">
      <NewDebtForm
          ref="newDebtFormRef"
          :people="people"
          @submit="addNewDebt"
      />
      <template #footer>
        <div class="dialog-actions">
          <button type="button" class="btn-cancel" @click="closeNewDebtDialog">Hủy</button>
          <button type="button" class="btn-submit" @click="submitNewDebtForm">Lưu</button>
        </div>
      </template>
    </Dialog>

    <Dialog
        v-if="dialogs.selectedDebt"
        v-model="dialogs.debtDetail"
        title="Chi tiết khoản nợ"
    >
      <ReadDebtForm
          ref="readDebtFormRef"
          :debt="dialogs.selectedDebt"
          @add-transaction="handleAddTransaction"
          @update-description="handleUpdateDescription"
      />
      <template #footer>
        <div class="dialog-actions">
          <button
              type="button"
              class="btn-blue"
              @click="openTransactionInput"
          >
            Thêm giao dịch
          </button>
          <button class="btn-cancel" type="button" @click="closeDebtDetailDialog">Đóng</button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
import Dialog from '../components/Dialog.vue';
import NewDebtForm from '../components/NewDebtForm.vue';
import ReadDebtForm from '../components/ReadDebtForm.vue';
import { useDebtsStore, customerStore, useTransactionStore } from '../stores/index.js';

const RecurringIcon = {
  template: `
      <span class="icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
          <path fill="currentColor" d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
        </svg>
      </span>
  `
}

const debtsStore = useDebtsStore();
const transactionStore = useTransactionStore();
const customersStore = customerStore();

const people = computed(() => customersStore.customers);

const dialogs = reactive({
  newDebt: false,
  debtDetail: false,
  selectedDebt: null,
});

const sortKey = ref('status');
const sortOrder = ref('asc');

const statusOrder = ['unpaid', 'pending', 'overdue', 'paid'];

const sortedDebts = computed(() => {
  const debts = debtsStore.debts.map(debt => ({
    ...debt,
    isRecurring: debt.recurringDay > 0,
  }));

  return debts.sort((a, b) => {
    if (sortKey.value === 'status') {
      const aIndex = statusOrder.indexOf(a.status);
      const bIndex = statusOrder.indexOf(b.status);
      return sortOrder.value === 'asc' ? aIndex - bIndex : bIndex - aIndex;
    }
    if (sortKey.value === 'amount') {
      return sortOrder.value === 'asc'
        ? a.amount - b.amount
        : b.amount - a.amount;
    }
    if (sortKey.value === 'isRecurring') {
      // Sort recurring debts first if asc
      return sortOrder.value === 'asc'
          ? (b.isRecurring ? 1 : 0) - (a.isRecurring ? 1 : 0)
          : (a.isRecurring ? 1 : 0) - (b.isRecurring ? 1 : 0);
    }
    return 0;
  });
});

function toggleSortOrder() {
  sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

function formatDate(date) {
  const d = new Date(date);
  return isNaN(d) ? 'Không xác định' : new Intl.DateTimeFormat('vi-VN').format(d);
}

function getStatusText(status) {
  switch (status) {
    case 'unpaid': return 'Chưa thu';
    case 'pending': return 'Đang thu';
    case 'paid': return 'Đã thu';
    case 'overdue': return 'Quá hạn';
    default: return status;
  }
}

function getStatusClass(status) {
  switch (status) {
    case 'pending': return 'bg-warning';
    case 'paid': return 'bg-success';
    case 'overdue': return 'bg-danger';
    default: return 'bg-primary';
  }
}

const newDebtFormRef = ref(null);
const readDebtFormRef = ref(null);

function openNewDebtForm() {
  dialogs.newDebt = true;
}

function closeNewDebtDialog() {
  dialogs.newDebt = false;
}

function submitNewDebtForm() {
  if (newDebtFormRef.value) {
    newDebtFormRef.value.$el.dispatchEvent(new Event('submit'));
  }
}

function openDebtDetail(debt) {
  dialogs.selectedDebt = debt;
  dialogs.debtDetail = true;
}

function closeDebtDetailDialog() {
  dialogs.debtDetail = false;
  dialogs.selectedDebt = null;
}

async function addNewDebt(debtData) {
  try {
    const exists = people.value.some(person => person.name === debtData.personName);

    if (!exists) {
      await customersStore.createCustomer(debtData.personName);
      await customersStore.getCustomers();
    }

    // Ensure customer exists before creating debt
    if (!people.value.find(p => p.name === debtData.personName)) return;

    await debtsStore.createDebt(debtData);
    await debtsStore.getDebts();

    dialogs.newDebt = false;
  } catch (error) {
    console.error('Error adding new debt:', error);
    alert('Có lỗi xảy ra khi tạo khoản nợ mới');
  }
}

async function handleAddTransaction({ amount, description }) {
  if (!dialogs.selectedDebt) return;

  try {
    const debtId = dialogs.selectedDebt.id;
    if (!debtId) return;

    const transactionData = {
      debtId,
      customerId: dialogs.selectedDebt.customerId,
      amount,
      description: description || dialogs.selectedDebt.name,
    };

    await transactionStore.createTransaction(transactionData);
    await transactionStore.getTransactions();

    const remainingAmount = dialogs.selectedDebt.amount - amount;
    await debtsStore.updateDebt(debtId, remainingAmount, new Date().toLocaleDateString());
    await debtsStore.getDebts();

    closeDebtDetailDialog();
  } catch (error) {
    console.error('Error adding transaction:', error);
    alert('Có lỗi xảy ra khi thêm giao dịch');
  }
}

async function handleUpdateDescription({ debtId, description }) {
  try {
    await debtsStore.updateDebtDescription(debtId, description);
    await debtsStore.getDebts();

    if (dialogs.selectedDebt && dialogs.selectedDebt.id === debtId) {
      dialogs.selectedDebt.description = description;
    }
  } catch (error) {
    console.error('Error updating debt description:', error);
    alert('Có lỗi xảy ra khi cập nhật ghi chú');
  }
}

function openTransactionInput() {
    if (readDebtFormRef.value?.openTransactionInput) {
    readDebtFormRef.value.openTransactionInput();
  }
}
</script>

<style scoped>
.icon {
  display: inline-block;
}
.icon svg {
  float: left;
}
.repeat {
  display: flex;
  align-items: center;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.sort-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1em;
}

.sort-controls label {
  font-size: 0.9em;
  color: #555;
}

.sort-controls select {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 0.9em;
  color: #333;
  background-color: #fff;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.sort-controls select:hover {
  border-color: #888;
}

.sort-order-btn {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background-color: #f0f0f0;
  cursor: pointer;
  font-size: 1em;
  color: #333;
  transition: background-color 0.2s ease;
}

.sort-order-btn:hover {
  background-color: #e0e0e0;
}
</style>
