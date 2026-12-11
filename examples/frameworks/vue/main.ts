import { createApp } from 'vue';
import App from './App.vue';
import { mountShell } from '../shell';

mountShell('workspace');
createApp(App).mount('#app');
