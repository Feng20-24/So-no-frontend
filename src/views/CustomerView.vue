<template>
  <div class="view-container">
    <div class="section">
      <h2 class="section-title">Khách hàng</h2>

      <div class="sort-controls">
        <label>Sắp xếp:</label>
        <select v-model="sortKey">
          <option value="amount">Số tiền</option>
          <option value="number">Số khoản nợ</option>
        </select>
        <button @click="toggleSortOrder" class="sort-order-btn">
          {{ sortOrder === 'asc' ? '▲' : '▼' }}
        </button>
      </div>

      <div class="content">
        <p v-if="sortedCustomers.length === 0" class="empty-state">
          Chưa có khách hàng nào
        </p>
        <div v-else class="item-list">
          <div
              v-for="customer in sortedCustomers"
              :key="customer.id"
              class="list-item"
              @click="openCustomerForm(customer)"
          >
            <div class="item-info">
              <div class="item-name">{{ customer.name }}</div>
              <div class="item-amount color-danger">{{ formatCurrency(customer.totalAmount) }}</div>
            </div>
            <div class="item-meta">
              <div class="color-primary">
                <span class="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z"/>
                  </svg>
                </span>
                {{ customer.totalDebts }} khoản nợ
              </div>
              <div>Cập nhật: {{ formatDate(customer.lastUpdate) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <FloatingActionButton @click="openCustomerForm()" />

    <CustomerForm
        v-if="formState.visible"
        :customer="formState.customer"
        @close="closeCustomerForm"
        @customer-added="refreshCustomers"
        @customer-updated="refreshCustomers"
    />
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
import CustomerForm from '../components/CustomerForm.vue';
import { customerStore } from '../stores/index.js';

const store = customerStore();

const formState = reactive({
  visible: false,
  customer: null,
});

const sortKey = ref('amount');
const sortOrder = ref('asc');

const sortedCustomers = computed(() => {
  const customers = [...store.getCustomerDebtTotals]; // copy array before sorting

  return customers.sort((a, b) => {
    if (sortKey.value === 'amount') {
      return sortOrder.value === 'asc'
          ? a.totalAmount - b.totalAmount
          : b.totalAmount - a.totalAmount;
    }
    if (sortKey.value === 'number') {
      return sortOrder.value === 'asc'
          ? a.totalDebts - b.totalDebts
          : b.totalDebts - a.totalDebts;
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
  if (isNaN(d)) return 'Không xác định';
  return new Intl.DateTimeFormat('vi-VN').format(d);
}

function openCustomerForm(customer = null) {
  formState.customer = customer;
  formState.visible = true;
}

function closeCustomerForm() {
  formState.visible = false;
  formState.customer = null;
}

async function refreshCustomers() {
  await store.getCustomers();
}
</script>

<style scoped>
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

.list-item {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.list-item:hover {
  background-color: #f8f9fa;
}

.list-item:active {
  background-color: #e9ecef;
}
</style> 