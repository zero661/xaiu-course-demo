<template>
  <div class="min-h-screen bg-background flex flex-col max-w-md mx-auto w-full relative">
    <!-- 顶部栏 -->
    <div class="sticky top-0 z-10 bg-white border-b border-border px-4 py-3 flex items-center gap-3">
      <button v-if="showBack" type="button" class="text-foreground mr-1" @click="router.back()">
        <ChevronLeft :size="22" />
      </button>
      <span class="font-bold text-foreground text-base flex-1 min-w-0 truncate">
        {{ title || '协同平台' }}
      </span>
      <button
        type="button"
        class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold shrink-0 hover:opacity-80 transition-opacity"
        @click="router.push('/student/profile')"
      >
        {{ avatarText }}
      </button>
    </div>

    <!-- 内容区 -->
    <main class="flex-1 overflow-y-auto pb-20">
      <slot />
    </main>

    <!-- 底部 TabBar -->
    <div class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-border z-20">
      <div class="flex">
        <button
          v-for="item in tabItems"
          :key="item.path"
          type="button"
          :class="[
            'flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors',
            route.path === item.path ? 'text-primary' : 'text-muted-foreground',
          ]"
          @click="router.push(item.path)"
        >
          <component :is="item.icon" :size="22" />
          <span class="text-xs">{{ item.label }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Home, BookOpen, CheckSquare, Zap, ChevronLeft } from 'lucide-vue-next';
import { studentInfo, refreshTasks } from '@/data/appData';
import { useRealtime } from '@/composables/useRealtime';

defineProps({
  title: { type: String, default: '' },
  showBack: { type: Boolean, default: false },
});

const router = useRouter();
const route = useRoute();

const tabItems = [
  { label: '首页', path: '/student/home', icon: Home },
  { label: '课程', path: '/student/courses', icon: BookOpen },
  { label: '任务', path: '/student/tasks', icon: CheckSquare },
  { label: '互动', path: '/student/interaction', icon: Zap },
];

const avatarText = computed(() => (studentInfo.name || '学').slice(0, 1));

// 页面切换时自动同步任务数据，避免教师删除/修改后学生端仍显示旧内容
const syncTasks = () => {
  refreshTasks().catch(() => {});
};
onMounted(syncTasks);
watch(() => route.path, syncTasks);

// 教师端任务/作业发生变更时实时刷新
useRealtime({
  role: 'student',
  channel: 'data_sync',
  onMessage: (msg) => {
    if (msg.type === 'data_changed' && (!msg.scope || msg.scope === 'tasks')) syncTasks();
  },
});
</script>
