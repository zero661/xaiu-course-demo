<template>
  <StudentLayout title="首页">
    <div class="px-4 py-4 space-y-5">
      <!-- 用户信息卡片 -->
      <div class="bg-primary rounded-2xl p-5 text-primary-foreground">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg shrink-0">
            {{ studentInfo.name[0] }}
          </div>
          <div>
            <div class="font-bold text-base">{{ studentInfo.name }}</div>
            <div class="text-white/70 text-sm">{{ studentInfo.studentId }} · {{ studentInfo.group }}</div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-white/10 rounded-xl p-3 text-center">
            <div class="text-2xl font-bold">{{ studentInfo.todayTasks }}</div>
            <div class="text-white/70 text-xs mt-0.5">今日任务</div>
          </div>
          <div class="bg-white/10 rounded-xl p-3 text-center">
            <div class="text-2xl font-bold">{{ studentInfo.completionRate }}%</div>
            <div class="text-white/70 text-xs mt-0.5">完成率</div>
          </div>
        </div>
      </div>

      <!-- 快捷入口 -->
      <div>
        <h3 class="font-semibold text-foreground mb-3">快捷入口</h3>
        <div class="grid grid-cols-4 gap-3">
          <button
            v-for="e in quickEntries"
            :key="e.label"
            type="button"
            class="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl border border-border hover:shadow-sm transition-shadow"
            @click="router.push(e.path)"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center" :class="e.color">
              <component :is="e.icon" :size="18" />
            </div>
            <span class="text-xs text-foreground font-medium">{{ e.label }}</span>
          </button>
        </div>
      </div>

      <!-- 最近任务 -->
      <div>
        <h3 class="font-semibold text-foreground mb-3">最近任务</h3>
        <div class="space-y-3">
          <div
            v-for="t in studentTasks.slice(0, 3)"
            :key="t.id"
            class="bg-white rounded-2xl border border-border p-4 hover:shadow-sm transition-shadow cursor-pointer"
            @click="router.push(`/student/tasks/${t.id}`)"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex-1 min-w-0">
                <div class="font-medium text-foreground text-sm">{{ t.name }}</div>
                <div class="text-xs text-muted-foreground mt-0.5">{{ t.course }}</div>
              </div>
              <span
                class="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                :class="t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : t.status === '进行中' ? 'bg-amber-50 text-amber-700' : 'bg-muted text-muted-foreground'"
              >{{ t.status }}</span>
            </div>
            <div class="flex items-center justify-between mt-3">
              <span class="text-xs text-muted-foreground">截止：{{ t.deadline }}</span>
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="t.priority === '高' ? 'bg-red-50 text-red-600' : t.priority === '中' ? 'bg-amber-50 text-amber-700' : 'bg-muted text-muted-foreground'"
              >{{ t.priority }}优先级</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import { studentInfo, studentTasks } from '@/data/appData';
import { BookOpen, CheckSquare, Users, Zap } from 'lucide-vue-next';

const router = useRouter();

const quickEntries = [
  { label: '我的课程', icon: BookOpen, path: '/student/courses', color: 'bg-blue-50 text-blue-600' },
  { label: '我的任务', icon: CheckSquare, path: '/student/tasks', color: 'bg-emerald-50 text-emerald-600' },
  { label: '小组空间', icon: Users, path: '/student/group', color: 'bg-violet-50 text-violet-600' },
  { label: '课堂互动', icon: Zap, path: '/student/interaction', color: 'bg-amber-50 text-amber-600' },
];
</script>
