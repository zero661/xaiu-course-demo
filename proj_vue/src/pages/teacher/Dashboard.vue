<template>
  <TeacherLayout>
    <div class="space-y-5">
      <!-- 页面标题 -->
      <div>
        <h1 class="text-2xl font-bold text-foreground">工作台</h1>
        <p class="text-muted-foreground text-sm mt-1">欢迎回来，{{ teacherInfo.name }}老师 · {{ today }}</p>
      </div>

      <!-- 图表区 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- 任务完成趋势 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <div class="flex items-center gap-2 mb-4">
            <TrendingUp :size="18" class="text-primary" />
            <h3 class="font-semibold text-foreground">任务完成趋势</h3>
          </div>
          <BaseChart :option="trendOption" :height="200" />
        </div>

        <!-- 课堂参与度 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <div class="flex items-center gap-2 mb-4">
            <Users :size="18" class="text-primary" />
            <h3 class="font-semibold text-foreground">课堂参与度</h3>
          </div>
          <BaseChart :option="participationOption" :height="200" />
        </div>
      </div>

      <!-- 底部列表 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- 最近课程 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 class="font-semibold text-foreground">最近课程</h3>
            <button type="button" class="text-primary text-sm hover:underline" @click="router.push('/teacher/courses')">查看全部</button>
          </div>
          <div class="divide-y divide-border">
            <div
              v-for="c in courses.slice(0, 4)"
              :key="c.id"
              class="flex items-center justify-between px-5 py-3.5 hover:bg-muted/40 transition-colors"
            >
              <div>
                <div class="text-sm font-medium text-foreground">{{ c.name }}</div>
                <div class="text-xs text-muted-foreground mt-0.5">{{ c.semester }} · {{ c.students }}名学生</div>
              </div>
              <span
                class="text-xs px-2.5 py-1 rounded-full font-medium"
                :class="c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'"
              >
                {{ c.status }}
              </span>
            </div>
          </div>
        </div>

        <!-- 最近提交 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 class="font-semibold text-foreground">最近提交</h3>
            <button type="button" class="text-primary text-sm hover:underline" @click="router.push('/teacher/tasks')">查看全部</button>
          </div>
          <div class="divide-y divide-border">
            <div
              v-for="s in submissions.slice(0, 4)"
              :key="s.id"
              class="flex items-center justify-between px-5 py-3.5 hover:bg-muted/40 transition-colors"
            >
              <div>
                <div class="text-sm font-medium text-foreground">{{ s.student }}</div>
                <div class="text-xs text-muted-foreground mt-0.5">{{ s.task }} · {{ s.time }}</div>
              </div>
              <span
                class="text-xs px-2.5 py-1 rounded-full font-medium"
                :class="s.status === '已通过' ? 'bg-emerald-50 text-emerald-700' : s.status === '已驳回' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'"
              >
                {{ s.status }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { useRouter } from 'vue-router';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import BaseChart from '@/components/charts/BaseChart.vue';
import { courses, teacherInfo, chartTaskTrend, chartParticipation, submissions } from '@/data/appData';
import { TrendingUp, Users } from 'lucide-vue-next';
import { COLORS, areaOption, barOption } from '@/lib/charts';

const router = useRouter();
const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

const trendOption = areaOption({
  categories: chartTaskTrend.weeks,
  series: [
    { name: '完成数', data: chartTaskTrend.completed, color: COLORS.primary, showArea: true },
    { name: '总数', data: chartTaskTrend.total, color: COLORS.green, dashed: true },
  ],
});

const participationOption = barOption({
  categories: chartParticipation.groups,
  series: [{ name: '参与度', data: chartParticipation.rates, color: COLORS.primary }],
  yMax: 100,
});
</script>
