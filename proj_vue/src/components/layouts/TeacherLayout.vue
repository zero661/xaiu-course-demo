<template>
  <div class="flex h-screen w-full bg-background overflow-hidden">
    <!-- 桌面侧边栏 -->
    <div class="hidden lg:flex lg:shrink-0">
      <Sidebar />
    </div>

    <!-- 移动端侧边栏遮罩 -->
    <div v-if="mobileOpen" class="fixed inset-0 z-50 lg:hidden">
      <div class="absolute inset-0 bg-black/40" @click="mobileOpen = false" />
      <div class="absolute left-0 top-0 bottom-0">
        <Sidebar />
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="flex-1 min-w-0 flex flex-col overflow-hidden">
      <div class="lg:hidden shrink-0 flex items-center gap-3 px-4 py-3 bg-white border-b border-border">
        <button type="button" class="text-foreground" @click="mobileOpen = true">
          <Menu :size="22" />
        </button>
        <span class="font-bold text-foreground">协同平台</span>
      </div>
      <main class="flex-1 overflow-y-auto p-4 md:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { h, ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { refreshTasks } from '@/data/appData';
import { useRealtime } from '@/composables/useRealtime';
import {
  LayoutDashboard, BookOpen, BarChart2, Zap,
  MessageSquare, Settings, LogOut, Menu,
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();
const mobileOpen = ref(false);

// 页面切换时自动同步任务数据（含删除、批改结果）
const syncTasks = () => {
  refreshTasks().catch(() => {});
};
onMounted(syncTasks);
watch(() => route.path, syncTasks);
useRealtime({
  role: 'teacher',
  channel: 'data_sync',
  onMessage: (msg) => {
    if (msg.type === 'data_changed' && (!msg.scope || msg.scope === 'tasks')) syncTasks();
  },
});

const menuItems = [
  { label: '工作台', path: '/teacher/dashboard', icon: LayoutDashboard },
  { label: '课程管理', path: '/teacher/courses', icon: BookOpen },
  { label: '监控分析', path: '/teacher/monitor', icon: BarChart2 },
  { label: '课堂互动', path: '/teacher/interaction', icon: Zap },
  { label: '评教管理', path: '/teacher/evaluation', icon: MessageSquare },
  { label: '系统设置', path: '/teacher/settings', icon: Settings },
];

const isActive = (path) =>
  route.path === path ||
  (path !== '/teacher/dashboard' && route.path.startsWith(path));

const go = (path) => {
  router.push(path);
  mobileOpen.value = false;
};

const Sidebar = () =>
  h('aside', { class: 'w-60 shrink-0 bg-white border-r border-border flex flex-col h-full overflow-y-auto' }, [
    h('div', { class: 'flex items-center gap-3 px-5 py-6 border-b border-border' }, [
      h('div', { class: 'w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0' }, '协'),
      h('div', {}, [
        h('div', { class: 'font-bold text-foreground text-base leading-tight' }, '协同平台'),
        h('div', { class: 'text-muted-foreground text-xs mt-0.5' }, 'Teacher Dashboard'),
      ]),
    ]),
    h('nav', { class: 'flex-1 px-3 py-4 flex flex-col gap-1' },
      menuItems.map((item) =>
        h('button', {
          key: item.path,
          type: 'button',
          onClick: () => go(item.path),
          class: `w-full flex items-center gap-3 px-3 h-11 rounded-xl text-sm transition-colors ${
            isActive(item.path)
              ? 'bg-primary text-primary-foreground font-semibold'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`,
        }, [h(item.icon, { size: 17 }), item.label])
      )
    ),
    h('div', { class: 'px-3 py-4 border-t border-border' }, [
      h('div', { class: 'flex items-center gap-3 px-3 py-2' }, [
        h('div', { class: 'w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold shrink-0' }, '张'),
        h('div', { class: 'flex-1 min-w-0' }, [
          h('div', { class: 'text-sm font-medium text-foreground truncate' }, '张伟'),
          h('div', { class: 'text-xs text-muted-foreground truncate' }, '副教授'),
        ]),
        h('button', {
          type: 'button',
          onClick: () => router.push('/login'),
          class: 'text-muted-foreground hover:text-destructive transition-colors',
        }, [h(LogOut, { size: 16 })]),
      ]),
    ]),
  ]);
</script>
