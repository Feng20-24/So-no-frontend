import {defineStore} from "pinia";
import {useUserStore} from "./user.js";

export const useDebtsStore = defineStore("debts", {
    state: () => ({
        debts: [],
    }),
    actions: {
        async getDebts() {
            console.log('🔍 getDebts called');
            console.log('🔍 Auth headers:', useUserStore().getAuthHeaders);

            try {
                const response = await fetch(`http://localhost:8080/debts`, {
                    method: "GET",
                    headers: useUserStore().getAuthHeaders,
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('🔍 Backend error:', response.status, errorText);
                    throw new Error(`Failed to fetch debts: ${response.status} ${errorText}`);
                }

                const debts = await response.json();
                this.debts = debts;
            } catch (error) {
                console.error('🔍 Error fetching debts:', error);
                throw error;
            }
        },


        async updateDebt(id, amount, date) {
            console.log('id ', id, '\n amount: ', amount, '\n date:', date);
            await fetch(`http://localhost:8080/debts/${id}`, {
                method: "PATCH",
                headers: useUserStore().getAuthHeaders,
                body: JSON.stringify({
                    amount: amount,
                    date: date,
                })
            });
            this.getDebts();
        },

        async createDebt(debtData) {
            console.log('Creating debt', debtData);
            
            try {
                const response = await fetch(`http://localhost:8080/debts`, {
                    method: "POST",
                    headers: useUserStore().getAuthHeaders,
                    body: JSON.stringify(debtData),
                });
                
                if (response.ok) {
                    const result = await response.json();
                    console.log('Backend response:', result);
                    
                    // Validate the response has an ID
                    if (!result.id && !result._id && !result.debtId) {
                        console.warn('Backend response missing ID field:', result);
                    }
                    
                    await this.getDebts();
                    console.log("Debt created successfully", result);

                    return result;
                } else {
                    const errorText = await response.text();
                    console.error('Backend error:', response.status, errorText);
                    throw new Error(`Failed to create debt: ${response.status} ${errorText}`);
                }
            } catch (error) {
                console.error('Error creating debt:', error);
                throw error;
            }
        },

        async updateDebtDescription(id, description) {
            console.log('Updating debt description', id, description);

            try {
                const response = await fetch(`http://localhost:8080/debts/${id}/description`, {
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