import {defineStore} from "pinia";
import {useUserStore} from "./user.js";
import {config} from "./config.js";

export const useTransactionStore = defineStore("transaction", {
    state: () => ({
        transactions: [],
    }),

    actions: {
        async getTransactions() {
            const response = await fetch(`${config.apiUrl}/transactions`, {
                method: "GET",
                headers: useUserStore().getAuthHeaders,
            });
            this.transactions = await response.json();
        },

        async createTransaction(transaction) {
            const response = await fetch(`${config.apiUrl}/transactions`, {
                method: "POST",
                headers: useUserStore().getAuthHeaders,
                body: JSON.stringify({
                    customerId: transaction.customerId,
                    debtId: transaction.debtId,
                    description: transaction.description,
                    status: transaction.status,
                    amount: transaction.amount,
                    date: new Date(),
                })
            });
        }
    }
})