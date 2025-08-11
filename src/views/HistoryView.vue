<template>
  <div class="view-container">
    <div class="section">
      <h2 class="section-title">Lịch sử</h2>

      <div class="sort-controls">
        <label>Sắp xếp:</label>
        <select v-model="sortKey">
          <option value="people">Người nợ</option>
          <option value="amount">Số tiền</option>
          <option value="time">Thời gian</option>
        </select>
        <button @click="toggleSortOrder" class="sort-order-btn">
          {{ sortOrder === 'asc' ? '▲' : '▼' }}
        </button>
      </div>

      <div class="content">
        <p v-if="sortedTransactions.length === 0" class="empty-state">Chưa có giao dịch nào</p>
        <div v-else class="item-list">
          <div
              v-for="transaction in sortedTransactions"
              :key="transaction.id"
              class="list-item border-left-success"
          >
            <div class="item-info">
              <div class="item-name">{{ transaction.description }}</div>
              <div class="item-amount color-success">{{ formatCurrency(transaction.amount) }}</div>
            </div>
            <div class="item-meta">
              <div>{{ transaction.customerName }}</div>
              <div>{{ formatDate(transaction.date) }}</div>
            </div>
            <div class="status-badge bg-success">
              Đã thu
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useTransactionStore } from '../stores/index.js';

const transactionStore = useTransactionStore();

const sortKey = ref('people');
const sortOrder = ref('asc');

function toggleSortOrder() {
  sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
}

const sortedTransactions = computed(() => {
  const transactions = [...transactionStore.transactions]; // shallow copy

  return transactions.sort((a, b) => {
    if (sortKey.value === 'people') {
      return sortOrder.value === 'asc'
          ? a.customerName.localeCompare(b.customerName)
          : b.customerName.localeCompare(a.customerName);
    }
    if (sortKey.value === 'amount') {
      return sortOrder.value === 'asc' ? a.amount - b.amount : b.amount - a.amount;
    }
    if (sortKey.value === 'time') {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder.value === 'asc' ? dateA - dateB : dateB - dateA;
    }
    return 0;
  });
});

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

function formatDate(date) {
  const d = new Date(date);
  if (isNaN(d)) return 'Không xác định';
  return new Intl.DateTimeFormat('vi-VN').format(d);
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
</style>
