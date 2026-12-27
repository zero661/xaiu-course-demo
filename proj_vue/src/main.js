import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './index.css';
import 'vue-sonner/style.css';
import { authState } from './services/auth';
import { hydrateAppData } from './data/appData';

async function bootstrap() {
  // 已登录状态（刷新页面）时先同步真实后端数据，再挂载应用，保证页面首次渲染即为真实数据
  if (authState.token) {
    try {
      await hydrateAppData();
    } catch (e) {
      // 后端暂不可用时仍允许进入页面，由各页面展示空态
      console.warn('[app] 数据初始化失败：', e?.message || e);
    }
  }
  createApp(App).use(router).mount('#app');
}

bootstrap();
