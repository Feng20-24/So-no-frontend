import {useUserStore} from "./user.js";

export * from './user.js';
export * from './debt.js';
export * from './customer.js';
export * from './transaction.js';

const stores = {};
setTimeout(() => {
    if (window.$stores) {
        window.location.reload();
    }
    Object.assign(stores, {
        user: useUserStore()
    });
    window.$stores = stores;
});

export default {
    install: app => {
        app.config.globalProperties.$stores = stores;
    }
};
