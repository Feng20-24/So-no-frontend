import {defineStore} from "pinia";
import {useTransactionStore} from "./transaction.js";
import {customerStore} from "./customer.js";
import {useDebtsStore} from "./debt.js";
import {config} from "./config.js";

export const useUserStore = defineStore("user", {
    state: () => ({
        id: 0,
        name: "",
        phone: "",
        email: "",
        avatarLink:"",
        token: null,
        isAuthenticated: false
    }),

    getters: {
        getAuthHeaders: (state) => {
            return {
                'Authorization': `Bearer ${state.token}`,
                'Content-Type': 'application/json'
            };
        },

        getTotalDebts: () => {
            const debtsStore = useDebtsStore();
            return debtsStore.debts.filter(debt => (debt.amount || 0) > 0).length;
        },

        getTotalAmount: () => {
            const debtsStore = useDebtsStore();
            return debtsStore.debts.reduce((sum, debt) => sum + (debt.amount || 0), 0);
        },

        getTotalPeople: () => {
            const customers = customerStore();
            const debtsStore = useDebtsStore();
            
            const customersWithActiveDebts = customers.customers.filter(customer => {
                const customerDebts = debtsStore.debts.filter(debt => 
                    debt.customerId === customer.id || debt.customerName === customer.name
                );
                const activeDebts = customerDebts.filter(debt => (debt.amount || 0) > 0);
                return activeDebts.length > 0;
            });
            
            return customersWithActiveDebts.length;
        }
    },

    actions: {
        async setAuth(userData, token) {
            this.id = userData.id;
            this.name = userData.name;
            this.phone = userData.phoneNumber || '';
            this.email = userData.email;
            this.avatarLink = userData.avatarLink || '';
            this.token = token;
            this.isAuthenticated = true;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));

            try {
                await this.getUserInfo();
                await useDebtsStore().getDebts();
                await useTransactionStore().getTransactions();
                await customerStore().getCustomers();

                console.log('🔍 Initial data loaded:', {
                    user: {id: this.id, name: this.name, email: this.email},
                    debts: useDebtsStore().debts,
                    transactions: useTransactionStore().transactions,
                    customers: customerStore().customers
                });
            } catch (error) {
                console.error('Error loading initial data:', error);
            }
        },

        clearAuth() {
            this.id = 0;
            this.name = "";
            this.phone = "";
            this.email = "";
            this.avatarLink = "";
            this.token = null;
            this.isAuthenticated = false;
            
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        },

        // async initAuth() {
        //     const token = localStorage.getItem('token');
        //     const user = localStorage.getItem('user');
        //
        //     if (token && user) {
        //         try {
        //             const userData = JSON.parse(user);
        //             this.id = userData.id;
        //             this.name = userData.name;
        //             this.phone = userData.phoneNumber || '';
        //             this.email = userData.email;
        //             this.token = token;
        //
        //             const isValid = await this.verifyToken();
        //             if (isValid) {
        //                 this.isAuthenticated = true;
        //
        //                 try {
        //                     await this.getUserInfo();
        //                     await useDebtsStore().getDebts();
        //                     await useTransactionStore().getTransactions();
        //                     await customerStore().getCustomers();
        //
        //                     console.log('🔍 Data loaded from localStorage:', {
        //                         user: {id: this.id, name: this.name, email: this.email},
        //                         debts: useDebtsStore().debts,
        //                         transactions: useTransactionStore().transactions,
        //                         customers: customerStore().customers
        //                     });
        //                 } catch (error) {
        //                     console.error('Error loading data from localStorage:', error);
        //                 }
        //             } else {
        //                 this.clearAuth();
        //             }
        //         } catch (error) {
        //             console.error('Error parsing stored user data:', error);
        //             this.clearAuth();
        //         }
        //     }
        // },

        async login(credentials) {
            try {
                const response = await fetch(`${config.apiUrl}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        identifier: credentials.identifier,
                        password: credentials.password,
                    })
                });
                const data = await response.json();
                await this.setAuth(data.user, data.token);
                return data;
            } catch (error) {
                console.error('Login error:', error);
                throw error;
            }
        },

        async signup(userData) {
            try {
                const response = await fetch(`${config.apiUrl}/auth/signup`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(userData)
                });
                const data = await response.json();
                await this.setAuth(data.user, data.token);
                return data;
            } catch (error) {
                console.error('Signup error:', error);
                throw error;
            }
        },

        async logout() {
            this.clearAuth();
        },

        async verifyToken() {
            if (!this.token) {
                return false;
            }

            try {
                const response = await fetch(`${config.apiUrl}/auth/verify`, {
                    method: 'POST',
                    headers: this.getAuthHeaders
                });

                if (!response.ok) {
                    this.clearAuth();
                    return false;
                }

                return true;
            } catch (error) {
                console.error('Token verification error:', error);
                this.clearAuth();
                return false;
            }
        },

        async getUserInfo() {
            try {
                const response = await fetch(`${config.apiUrl}/auth/me`, {
                    method: "GET",
                    headers: this.getAuthHeaders
                });

                const data = await response.json();
                this.name = data.name;
                this.phone = data.phoneNumber;
                this.email = data.email;
                this.avatarLink = data.avatarLink;
            } catch (err) {
                console.error('Get user info error:', err);
                throw err;
            }
        },

        async updateInfo(userInfo) {
            this.name = userInfo.name;
            this.phone = userInfo.phoneNumber;
            this.email = userInfo.email;
            this.avatarLink = userInfo.avatarLink;

            try {
                await fetch(`${config.apiUrl}/users/info`, {
                    method: 'PATCH',
                    headers: this.getAuthHeaders,
                    body: JSON.stringify({
                        name: this.name,
                        email: this.email,
                        phoneNumber: this.phone,
                        avatarLink: this.avatarLink,
                    })
                });
            } catch (err) {
                console.error('Update info error:', err);
                throw err;
            }
        }
    }
});
