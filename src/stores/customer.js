import {defineStore} from "pinia";
import {useUserStore} from "./user.js";
import {useDebtsStore} from "./debt.js";
import {config} from "./config.js";

export const customerStore = defineStore("customers", {
    state: () => ({
        customers: [],
    }),

    getters: {
        getCustomerDebtTotals: (state) => {
            const debtsStore = useDebtsStore();
            const customers = state.customers;
            
            return customers.map(customer => {
                const customerDebts = debtsStore.debts.filter(debt => 
                    debt.customerId === customer.id || debt.customerName === customer.name
                );
                
                const activeDebts = customerDebts.filter(debt => (debt.amount || 0) > 0);
                
                const totalAmount = customerDebts.reduce((sum, debt) => sum + (debt.amount || 0), 0);
                const totalDebts = activeDebts.length; 
                
                return {
                    ...customer,
                    totalDebts,
                    totalAmount
                };
            });
        }
    },

    actions: {
        async getCustomers() {
            const response = await fetch(`${config.apiUrl}/customers`, {
                method: "GET",
                headers: useUserStore().getAuthHeaders,
            });
            this.customers = await response.json();
        },

        async createCustomer(name) {
            await fetch(`${config.apiUrl}/customers`, {
                method: "POST",
                headers: useUserStore().getAuthHeaders,
                body: JSON.stringify({
                    name: name,
                    lastUpdate: Date.now(),
                }),
            });
            await this.getCustomers();
        }
    },
});