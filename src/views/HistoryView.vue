<template>
  <div class="view-container">
    <div class="section">
      <h2 class="section-title">Lịch sử</h2>
      <div class="content">
        <p v-if="transactions.length === 0" class="empty-state">Chưa có giao dịch nào</p>
        <div v-else class="item-list">
          <div v-for="transaction in transactions" :key="transaction.id" class="list-item border-left-success">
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
import {computed} from 'vue';
import {useTransactionStore} from "../stores/index.js";

// Sample data - will be replaced with actual data later

const transactionStore = useTransactionStore();
const transactions = computed(() => transactionStore.transactions);

// const transactions = ref([
//   {
//     id: 1,
//     debtName: 'Tiền điện tháng 6',
//     amount: 450000,
//     personName: 'Nguyễn Văn A',
//     date: new Date(2025, 6, 15)
//   },
//   {
//     id: 2,
//     debtName: 'Tiền nước tháng 6',
//     amount: 200000,
//     personName: 'Trần Thị B',
//     date: new Date(2025, 6, 16)
//   },
//   {
//     id: 3,
//     debtName: 'Tiền thuê nhà tháng 5',
//     amount: 3500000,
//     personName: 'Lê Văn C',
//     date: new Date(2025, 5, 30)
//   },
// ]);

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const formatDate = (date) => {
  return new Intl.DateTimeFormat('vi-VN').format(new Date(date));
};

const showTransactionHistory = () => {
  alert('Xem chi tiết lịch sử giao dịch (chức năng đang phát triển)');
};
</script>

<style scoped>
/* Component-specific styles only */
</style>
