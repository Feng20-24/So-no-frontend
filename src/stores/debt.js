import {defineStore} from "pinia";
import {useUserStore} from "./user.js";
import {config} from "./config.js";

export const useDebtsStore = defineStore("debts", {
    state: () => ({
        debts: [],
    }),
    actions: {
        async getDebts() {
            console.log('🔍 getDebts called');
            console.log('🔍 Auth headers:', useUserStore().getAuthHeaders);

            try {
                const response = await fetch(`${config.apiUrl}/debts`, {
                    method: "GET",
                    headers: useUserStore().getAuthHeaders,
                });
                this.debts = await response.json();
            } catch (error) {
                console.error('🔍 Error fetching debts:', error);
                throw error;
            }
        },


        async updateDebt(id, amount, date) {
            console.log('id ', id, '\n amount: ', amount, '\n date:', date);
            await fetch(`${config.apiUrl}/debts/${id}`, {
                method: "PATCH",
                headers: useUserStore().getAuthHeaders,
                body: JSON.stringify({
                    amount: amount,
                    date: date,
                })
            });
            await this.getDebts();
        },

        async createDebt(debtData) {
            console.log('Creating debt', debtData);
            
            try {
                const response = await fetch(`${config.apiUrl}/debts`, {
                    method: "POST",
                    headers: useUserStore().getAuthHeaders,
                    body: JSON.stringify(debtData),
                });
                await this.getDebts();
                const result = await response.json();
                console.log('Backend response:', result);
                return result;
            } catch (error) {
                console.error('Error creating debt:', error);
                throw error;
            }
        },

        async updateDebtDescription(id, description) {
            console.log('Updating debt description', id, description);

            try {
                await fetch(`${config.apiUrl}/debts/${id}/description`, {
                    method: "PATCH",
                    headers: useUserStore().getAuthHeaders,
                    body: JSON.stringify({
                        description: description,
                    })
                });
                console.log("Debt description updated successfully");
                await this.getDebts();
            } catch (error) {
                console.error('Error updating debt description:', error);
                throw error;
            }
        }
    }

})