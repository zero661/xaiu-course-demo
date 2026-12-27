<template>
  <div class="min-h-screen bg-background flex flex-col items-center justify-center p-6 max-w-md mx-auto">
    <!-- Logo -->
    <div class="flex items-center gap-3 mb-10">
      <div class="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-2xl">
        协
      </div>
    </div>
    <!-- 标题 -->
    <h1 class="text-3xl font-bold text-foreground text-center mb-3">课程小组任务</h1>
    <h1 class="text-3xl font-bold text-foreground text-center mb-4">协同平台</h1>
    <p class="text-muted-foreground text-center text-base mb-10 max-w-xs leading-relaxed">
      高效的课程协同管理，让小组协作更简单
    </p>
    <!-- 插画区 -->
    <div class="w-full bg-white rounded-3xl border border-border p-8 mb-10">
      <div class="grid grid-cols-2 gap-4">
        <div
          v-for="item in features"
          :key="item.label"
          class="flex flex-col items-center gap-2 p-4 bg-muted/40 rounded-2xl"
        >
          <span class="text-2xl">{{ item.icon }}</span>
          <span class="text-sm font-medium text-foreground">{{ item.label }}</span>
        </div>
      </div>
    </div>
    <!-- 按钮 -->
    <div class="w-full space-y-3">
      <button
        type="button"
        class="w-full h-12 bg-primary text-primary-foreground rounded-2xl font-semibold text-base hover:opacity-90 transition-opacity"
        @click="router.push('/login')"
      >
        立即登录
      </button>
      <button
        type="button"
        class="w-full h-12 bg-white border border-border text-foreground rounded-2xl font-semibold text-base hover:bg-muted/50 transition-colors"
      >
        注册账号
      </button>
    </div>
    <p class="text-xs text-muted-foreground mt-8 text-center">
      面向高校课程教学场景的协同管理平台
    </p>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const features = [
  { icon: '📚', label: '课程管理' },
  { icon: '👥', label: '小组协作' },
  { icon: '✅', label: '任务追踪' },
  { icon: '⚡', label: '课堂互动' },
];
</script>
