<template>
  <div class="view-container">
    <!-- All Debts Section -->
    <div class="section">
      <h2 class="section-title">Khoản nợ</h2>
      <div class="sort-controls">
        <label> Sắp xếp:</label>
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
          Chưa có khoản nợ nào (Total debts: {{ store.debts.length }})
        </p>
        <div v-else class="item-list">
          <!-- One-time debts -->
          <div v-for="debt in sortedDebts" :key="debt.id" :class="{ 'border-left-primary': debt.isRecurring }"
               class="list-item" @click="showDebtDetail(debt)">
            <div class="item-info">
              <div class="item-name">{{ debt.name }}</div>
              <div class="item-amount color-danger">{{ formatCurrency(debt.amount) }}</div>
            </div>
            <div class="item-meta">
              <div>{{ debt.customerName }}</div>
              <div v-if="debt.isRecurring" class="color-primary repeat">
                <span class="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
                  </svg>
                </span>
                <span>
                  Hàng tháng (Ngày {{ debt.recurringDay }})
                </span>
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
    
    <FloatingActionButton @click="showNewDebtForm" />
    
    <!-- New Debt Dialog -->
    <Dialog v-model="isNewDebtDialogVisible" title="Tạo khoản nợ mới">
      <NewDebtForm 
        ref="newDebtFormRef"
        :people="people" 
        @submit="addNewDebt" 
      />
      <template #footer>
        <div class="dialog-actions">
          <button type="button" class="btn-cancel" @click="isNewDebtDialogVisible = false">Hủy</button>
          <button type="button" class="btn-submit" @click="submitNewDebtForm">Lưu</button>
        </div>
      </template>
    </Dialog>

    <!-- Debt Detail Dialog -->
    <Dialog v-if="selectedDebt" v-model="isDebtDetailDialogVisible" title="Chi tiết khoản nợ">
      <ReadDebtForm :debt="selectedDebt" @add-transaction="handleAddTransaction"
                    @update-description="handleUpdateDescription"/>
      <template #footer>
        <div class="dialog-actions">
          <button class="btn-cancel" type="button" @click="isDebtDetailDialogVisible = false">Đóng</button>
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import {computed, ref} from 'vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
import Dialog from '../components/Dialog.vue';
import NewDebtForm from '../components/NewDebtForm.vue';
import ReadDebtForm from '../components/ReadDebtForm.vue';
import {useDebtsStore, useUserStore, customerStore, useTransactionStore} from "../stores/index.js";

const store = useDebtsStore();
const transactionStore = useTransactionStore();
const people = computed(() => customerStore().customers);

// Dialog visibility state
const isNewDebtDialogVisible = ref(false);
const isDebtDetailDialogVisible = ref(false);
const selectedDebt = ref(null);

const sortKey = ref('status'); // default sort by status
const sortOrder = ref('asc'); // or 'desc'
const statusOrder = ['unpaid', 'pending', 'overdue', 'paid'];

const sortedDebts = computed(() => {
  const debts = [...store.debts];

  // Add isRecurring property based on recurringDay
  const debtsWithRecurring = debts.map(debt => ({
    ...debt,
    isRecurring: debt.recurringDay > 0
  }));

  return debtsWithRecurring.sort((a, b) => {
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

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const formatDate = (date) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Không xác định';
  return new Intl.DateTimeFormat('vi-VN').format(d);
};

const getStatusText = (status) => {
  switch(status) {
    case 'unpaid':
      return 'Chưa thu';
    case 'pending':
      return 'Đang thu';
    case 'paid':
      return 'Đã thu';
    case 'overdue':
      return 'Quá hạn';
    default:
      return status;
  }
};

const getStatusClass = (status) => {
  switch(status) {
    case 'pending':
      return 'bg-warning';
    case 'paid':
      return 'bg-success';
    case 'overdue':
      return 'bg-danger';
    default:
      return 'bg-primary';
  }
};

const newDebtFormRef = ref(null);

const showNewDebtForm = () => {
  isNewDebtDialogVisible.value = true;
};

const submitNewDebtForm = () => {
  if (newDebtFormRef.value) {
    // Trigger the form's submit method programmatically
    newDebtFormRef.value.$el.dispatchEvent(new Event('submit'));
  }
};

const showDebtDetail = (debt) => {
  selectedDebt.value = debt;
  console.log('Selected debt:', selectedDebt.value);
  isDebtDetailDialogVisible.value = true;
};

const addNewDebt = async (debtData) => {
  try {
    const personExists = people.value.some(person => person.name === debtData.personName);
    if (!personExists) {
      await customerStore().createCustomer(debtData.personName);
      await customerStore().getCustomers();
    }

    const customer = people.value.find(person => person.name === debtData.personName);
    if (!customer) {
      console.error('Customer not found after creation:', debtData.personName);
      return;
    }

    const createdDebt = await useDebtsStore().createDebt(debtData);
    console.log('Created debt response:', createdDebt);

    const debtAmount = debtData.status === 'paid' ? 0 : debtData.amount;
    const debtNumber = debtData.status === 'paid' ? 0 : 1;
    
    try {
      await customerStore().updateCustomerDebtInfo(debtData.personName, debtNumber, debtAmount);
      await customerStore().getCustomers();
    } catch (error) {
      console.error('Failed to update customer debt info:', error);
    }
    
    await useDebtsStore().getDebts();

    const userStore = useUserStore();
    if (userStore.updateDebtsInfo) {
      const customers = customerStore().customers;
      console.log('Customers:', customers);
      const customersWithDebts = customers.filter(c => c.debtNumber > 0);
      
      await userStore.updateDebtsInfo({
        debtNumber: customers.reduce((sum, c) => sum + c.debtNumber, 0),
        debtAmount: customers.reduce((sum, c) => sum + c.debtAmount, 0),
        customerNumber: customersWithDebts.length
      });
    }

    isNewDebtDialogVisible.value = false;
  } catch (error) {
    console.error('Error adding new debt:', error);
    alert('Có lỗi xảy ra khi tạo khoản nợ mới');
  }
};

const handleAddTransaction = async ({amount, description}) => {
  if (!selectedDebt.value) return;

  try {
    const debtId = selectedDebt.value.id;
    if (!debtId) {
      console.error('No valid debt ID found:', selectedDebt.value);
      return;
    }

    // Create transaction data
    const transactionData = {
      debtId: debtId,
      customerId: selectedDebt.value.customerId,
      amount,
      description: description || selectedDebt.value.name,
    };

    console.log('Transaction data:', transactionData);

    // Add transaction to store
    await transactionStore.createTransaction(transactionData);
    await transactionStore.getTransactions();

    // // Update debt amount (reduce by the transaction amount)
    const remainingAmount = selectedDebt.value.amount - amount;
    await store.updateDebt(selectedDebt.value.id, remainingAmount, new Date().toLocaleDateString());
    await store.getDebts();

    // Update user totals in profile
    const userStore = useUserStore();
    if (userStore.updateDebtsInfo) {
      const customers = customerStore().customers;
      const customersWithDebts = customers.filter(c => c.debtNumber > 0);
      await userStore.updateDebtsInfo({
        debtNumber: customersWithDebts.reduce((sum, c) => sum + c.debtNumber, 0),
        debtAmount: customersWithDebts.reduce((sum, c) => sum + c.debtAmount, 0),
        customerNumber: customersWithDebts.length
      });
    }

    // Close the dialog
    isDebtDetailDialogVisible.value = false;
    selectedDebt.value = null;

  } catch (error) {
    console.error('Error adding transaction:', error);
    alert('Có lỗi xảy ra khi thêm giao dịch');
  }
};

const handleUpdateDescription = async ({debtId, description}) => {
  try {
    // Call the backend API to update the debt description
    await store.updateDebtDescription(debtId, description);

    // Refresh the debts list to get the updated data
    await store.getDebts();

    // Update the selected debt with the new description
    if (selectedDebt.value && selectedDebt.value.id === debtId) {
      selectedDebt.value.description = description;
    }

    console.log('Debt description updated successfully');
  } catch (error) {
    console.error('Error updating debt description:', error);
    alert('Có lỗi xảy ra khi cập nhật ghi chú');
  }
};
</script>

<style scoped>
/* Component-specific styles only */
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