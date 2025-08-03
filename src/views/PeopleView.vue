<template>
  <div class="view-container">
    <div class="section">
      <h2 class="section-title">Người nợ</h2>
      <div class="content">
        <p v-if="people.length === 0" class="empty-state">Chưa có người nợ nào</p>
        <div v-else class="item-list">
          <div v-for="person in peopleWithTotals" :key="person.id" class="list-item" @click="viewPerson(person)">
            <div class="item-info">
              <div class="item-name">{{ person.name }}</div>
              <div class="item-amount color-danger">{{ formatCurrency(person.totalAmount) }}</div>
            </div>
            <div class="item-meta">
              <div class="color-primary">
                <span class="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
                    <path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z"/>
                  </svg>
                </span>
                {{ person.totalDebts }} khoản nợ {{ person.totalDebts === 0 ? '(đã trả hết)' : '(còn nợ)' }}
              </div>
              <div>Cập nhật: {{ formatDate(person.lastUpdate) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <FloatingActionButton @click="showNewPersonForm" />
    
    <!-- People Form Modal -->
    <PeopleForm 
      v-if="showForm" 
      :customer="selectedCustomer"
      @close="closeForm"
      @customer-added="handleCustomerAdded"
      @customer-updated="handleCustomerUpdated"
    />
  </div>
</template>

<script setup>
import {computed, ref} from 'vue';
import FloatingActionButton from '../components/FloatingActionButton.vue';
import PeopleForm from '../components/PeopleForm.vue';
import {customerStore, useDebtsStore, useUserStore} from "../stores/index.js";

const store = customerStore();
const people = computed(() => store.customers);
const peopleWithTotals = computed(() => store.getCustomerDebtTotals);
const showForm = ref(false);
const selectedCustomer = ref(null);

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const formatDate = (date) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Không xác định';
  return new Intl.DateTimeFormat('vi-VN').format(d);
};

const showNewPersonForm = () => {
  selectedCustomer.value = null;
  showForm.value = true;
};

const viewPerson = (person) => {
  selectedCustomer.value = person;
  showForm.value = true;
};

const closeForm = () => {
  showForm.value = false;
  selectedCustomer.value = null;
};

const handleCustomerAdded = async () => {
  await store.getCustomers();
};

const handleCustomerUpdated = async () => {
  await store.getCustomers();
};
</script>

<style scoped>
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
