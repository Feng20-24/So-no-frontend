import {createApp} from 'vue'
import {createPinia} from "pinia";
import App from './App.vue'
import router from './router'
import './style.css'

// Import Vant styles
import 'vant/lib/index.css'

const app = createApp(App)
const pinia = createPinia();

// Use Vue Router
app.use(pinia);
app.use(router)

// Mount the app
app.mount('#app')
