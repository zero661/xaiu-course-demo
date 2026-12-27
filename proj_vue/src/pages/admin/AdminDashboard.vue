<template>
  <AdminLayout>
    <div class="space-y-5">
      <div>
        <h1 class="text-2xl font-bold text-foreground">工作台</h1>
        <p class="text-muted-foreground text-sm mt-1">平台整体数据概览</p>
      </div>

      <!-- 当前学期 -->
      <div class="bg-white rounded-2xl border border-border p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <CalendarRange :size="20" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-semibold text-foreground">
            当前学期：{{ adminStats.currentSemester?.name || '未设置' }}
          </div>
          <div class="text-xs text-muted-foreground mt-0.5">
            状态 {{ adminStats.currentSemester?.status || '-' }}
            <span v-if="adminStats.currentSemester?.enrollStart">
              · 选课 {{ adminStats.currentSemester.enrollStart }} ~ {{ adminStats.currentSemester.enrollEnd }}
            </span>
            · 共 {{ adminStats.teachingClassCount || 0 }} 个教学班 / {{ adminStats.enrollmentTotal || 0 }} 人次选课
          </div>
        </div>
        <button
          type="button"
          class="h-9 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 shrink-0"
          @click="router.push('/admin/academic')"
        >
          进入教务管理
        </button>
      </div>

      <!-- 统计卡片 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="s in statCards" :key="s.label" class="bg-white rounded-2xl border border-border p-5">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center mb-3" :class="s.color">
            <component :is="s.icon" :size="20" />
          </div>
          <div class="text-2xl font-bold text-foreground">{{ s.value.toLocaleString() }}</div>
          <div class="text-sm text-muted-foreground mt-0.5">{{ s.label }}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- 用户增长趋势 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <h3 class="font-semibold text-foreground mb-4">用户增长趋势</h3>
          <BaseChart :option="growthOption" :height="220" />
        </div>

        <!-- 课程活跃度 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <h3 class="font-semibold text-foreground mb-4">课程活跃度（月）</h3>
          <BaseChart :option="courseActiveOption" :height="220" />
        </div>
      </div>

      <!-- 最近注册 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div v-for="section in recentSections" :key="section.title" class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="px-5 py-4 border-b border-border font-semibold text-foreground text-sm">{{ section.title }}</div>
          <div class="divide-y divide-border">
            <div v-for="item in section.items" :key="item.name" class="flex items-center gap-3 px-5 py-3.5">
              <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">
                {{ item.name[0] }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-foreground">{{ item.name }}</div>
                <div class="text-xs text-muted-foreground">{{ item.dept }}</div>
              </div>
              <div class="text-xs text-muted-foreground shrink-0">{{ item.time }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import AdminLayout from '@/components/layouts/AdminLayout.vue';
import BaseChart from '@/components/charts/BaseChart.vue';
import { adminStats, adminTeachers, adminStudents } from '@/data/appData';
import { Users, GraduationCap, BookOpen, Activity, CalendarRange } from 'lucide-vue-next';
import { COLORS, barOption, lineOption } from '@/lib/charts';

const router = useRouter();

const statCards = computed(() => [
  { label: '教师总数', value: adminStats.teacherCount, icon: GraduationCap, color: 'bg-violet-50 text-violet-600' },
  { label: '学生总数', value: adminStats.studentCount, icon: Users, color: 'bg-blue-50 text-blue-600' },
  { label: '教学班总数', value: adminStats.teachingClassCount ?? adminStats.courseCount, icon: BookOpen, color: 'bg-emerald-50 text-emerald-600' },
  { label: '选课人次', value: adminStats.enrollmentTotal || 0, icon: Activity, color: 'bg-amber-50 text-amber-600' },
]);

const growthOption = computed(() => lineOption({
  categories: adminStats.months,
  series: [
    { name: '学生', data: adminStats.studentGrowth, color: COLORS.primary },
    { name: '教师', data: adminStats.teacherGrowth, color: COLORS.green },
  ],
  legend: true,
}));

const courseActiveOption = computed(() => barOption({
  categories: adminStats.months,
  series: [{ name: '课程数', data: adminStats.activeCoursesByMonth, color: COLORS.primary }],
  barMaxWidth: 24,
}));

const recentSections = computed(() => [
  {
    title: '最近注册教师',
    items: adminTeachers.slice(0, 3).map((t) => ({ name: t.name, dept: t.department || '-', time: '' })),
  },
  {
    title: '最近注册学生',
    items: adminStudents.slice(0, 3).map((s) => ({ name: s.name, dept: s.class || '-', time: '' })),
  },
]);
</script>
