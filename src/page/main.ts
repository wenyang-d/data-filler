import { createApp } from 'vue'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './style.css'
import App from './App.vue'
import 'uno.css'
import { useDark } from '@vueuse/core'

useDark()

createApp(App).mount('#app')
