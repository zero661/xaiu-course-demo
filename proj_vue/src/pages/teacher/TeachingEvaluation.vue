<template>
  <TeacherLayout>
    <div class="space-y-5">
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 class="text-2xl font-bold text-foreground">评教管理</h1>
          <p class="text-muted-foreground text-sm mt-1">查看学生对课程的匿名评价</p>
        </div>
        <select
          v-model="selectedClass"
          class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
        >
          <option v-for="c in teachingClasses" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>

      <!-- 统计卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- 平均分 -->
        <div class="bg-white rounded-2xl border border-border p-6 flex items-center gap-6">
          <div class="text-center">
            <div class="text-5xl font-bold text-foreground">{{ avgScore }}</div>
            <div class="mt-2">
              <StarDisplay :score="avgStarScore" />
            </div>
            <div class="text-xs text-muted-foreground mt-1.5">综合评分</div>
          </div>
          <div class="flex-1 min-w-0 space-y-2">
            <div v-for="d in starDist" :key="d.star" class="flex items-center gap-2">
              <div class="flex gap-0.5 shrink-0">
                <Star
                  v-for="i in [1, 2, 3, 4, 5]"
                  :key="i"
                  :size="10"
                  :class="i <= d.star ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'"
                />
              </div>
              <div class="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${d.pct}%` }" />
              </div>
              <span class="text-xs text-muted-foreground w-6 text-right shrink-0">{{ d.count }}</span>
            </div>
          </div>
        </div>

        <!-- 统计数字 -->
        <div class="grid grid-cols-2 gap-4">
          <div v-for="s in summaryStats" :key="s.label" class="bg-white rounded-2xl border border-border p-4">
            <div class="text-2xl font-bold" :class="s.color">{{ s.value }}</div>
            <div class="text-sm text-muted-foreground mt-0.5">{{ s.label }}</div>
          </div>
        </div>
      </div>

      <!-- 评教列表 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="px-5 py-4 border-b border-border font-semibold text-foreground">评教列表</div>
        <div class="divide-y divide-border">
          <div v-for="e in classEvaluations" :key="e.id" class="px-5 py-4 hover:bg-muted/30 transition-colors">
            <div class="flex items-start justify-between gap-4">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-sm shrink-0">
                  匿
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-medium text-foreground">匿名用户</span>
                    <StarDisplay :score="e.score" />
                  </div>
                  <p class="text-sm text-muted-foreground mt-1 leading-relaxed">{{ e.comment }}</p>
                </div>
              </div>
              <span class="text-xs text-muted-foreground shrink-0">{{ e.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { ref, computed, h } from 'vue';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import { teachingEvaluations, teachingClasses } from '@/data/appData';
import { Star } from 'lucide-vue-next';

const starDist = [
  { star: 5, count: 28, pct: 56 },
  { star: 4, count: 14, pct: 28 },
  { star: 3, count: 6, pct: 12 },
  { star: 2, count: 2, pct: 4 },
  { star: 1, count: 0, pct: 0 },
];

const StarDisplay = (props) =>
  h('div', { class: 'flex gap-0.5' }, [1, 2, 3, 4, 5].map((i) =>
    h(Star, { key: i, size: 14, class: i <= props.score ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground' })
  ));
StarDisplay.props = { score: { type: Number, required: true } };

const selectedClass = ref(teachingClasses[0]?.id || '');
const currentClass = computed(() => teachingClasses.find((c) => c.id === selectedClass.value));
const classEvaluations = computed(() =>
  teachingEvaluations.filter((e) => e.courseId === currentClass.value?.courseId)
);
const avgScore = computed(() => {
  if (!classEvaluations.value.length) return '0.0';
  return (classEvaluations.value.reduce((sum, e) => sum + e.score, 0) / classEvaluations.value.length).toFixed(1);
});
const avgStarScore = computed(() => Math.round(Number(avgScore.value)));

const summaryStats = computed(() => {
  const list = classEvaluations.value;
  const good = list.filter((e) => e.score >= 4).length;
  const enrolled = Number(currentClass.value?.students || 0);
  const participants = Math.min(list.length, enrolled || list.length);
  return [
    { label: '总评价数', value: list.length, color: 'text-primary' },
    { label: '好评率', value: list.length ? `${Math.round((good / list.length) * 100)}%` : '0%', color: 'text-emerald-600' },
    { label: '参与人数', value: participants, color: 'text-amber-600' },
    { label: '参与率', value: enrolled ? `${Math.round((list.length / enrolled) * 100)}%` : '0%', color: 'text-violet-600' },
  ];
});
</script>
