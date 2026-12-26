import './style.css';
import { createApp } from 'vue';
import Application from './Application.vue';
import router from './navigation.js';

createApp(Application).use(router).mount('#app');
