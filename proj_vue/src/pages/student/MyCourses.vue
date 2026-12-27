<template>
  <StudentLayout title="我的课程">
    <div class="px-4 py-4 space-y-4">
      <!-- 学期筛选 -->
      <div class="flex items-center gap-2">
        <div class="relative flex-1">
          <select
            v-model="semesterId"
            class="w-full h-11 pl-4 pr-10 rounded-xl border border-border text-sm font-medium text-foreground bg-white outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
          >
            <option v-for="s in semesterOptions" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
          <ChevronRight :size="16" class="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      <!-- 课程卡片列表 -->
      <div class="grid grid-cols-1 gap-4">
        <button
          v-for="(c, idx) in filtered"
          :key="c.id"
          type="button"
          class="bg-white rounded-2xl border border-border overflow-hidden hover:border-primary/30 hover:shadow-sm transition-all text-left w-full"
          @click="router.push(`/student/courses/${c.id}`)"
        >
          <div class="h-2 w-full bg-gradient-to-r" :class="COVER_COLORS[idx % COVER_COLORS.length]" />
          <div class="p-4">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-3 min-w-0">
                <div
                  class="w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0"
                  :class="COVER_COLORS[idx % COVER_COLORS.length]"
                >
                  <BookOpen :size="17" class="text-white" />
                </div>
                <div class="min-w-0">
                  <div class="font-semibold text-foreground text-sm leading-snug truncate">
                    {{ c.name }}<span class="text-xs font-normal text-muted-foreground ml-1">{{ c.classNo }}班</span>
                  </div>
                  <div class="text-xs text-muted-foreground mt-0.5">{{ c.teacher }} 老师 · {{ c.credits }} 学分</div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span
                  class="text-xs px-2 py-0.5 rounded-full font-medium"
                  :class="c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'"
                >
                  {{ c.status }}
                </span>
                <ChevronRight :size="14" class="text-muted-foreground" />
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-3">
              <span class="flex items-center gap-1"><CalendarRange :size="11" />{{ c.schedule || '未排课' }}</span>
              <span class="flex items-center gap-1"><MapPin :size="11" />{{ c.classroom || '待定' }}</span>
              <span class="flex items-center gap-1"><CheckSquare :size="11" />{{ c.tasks }} 个任务</span>
              <span class="flex items-center gap-1"><Users :size="11" />{{ c.semester }}</span>
            </div>
          </div>
        </button>
      </div>

      <!-- 空状态 -->
      <div v-if="!filtered.length" class="bg-white rounded-2xl border border-border py-14 text-center">
        <BookOpen :size="34" class="mx-auto text-muted-foreground/40" />
        <p class="text-sm text-muted-foreground mt-2">该学期暂未安排课程</p>
        <p class="text-xs text-muted-foreground/70 mt-1">课程由教务处统一分配，如有疑问请联系教务处</p>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import { studentCourses, semesters } from '@/data/appData';
import { BookOpen, ChevronRight, Users, CheckSquare, CalendarRange, MapPin } from 'lucide-vue-next';

const COVER_COLORS = [
  'from-primary to-primary/70',
  'from-emerald-500 to-emerald-700',
  'from-violet-500 to-violet-700',
  'from-amber-500 to-amber-700',
  'from-rose-500 to-rose-700',
];

const router = useRouter();
const semesterId = ref('all');

const semesterOptions = computed(() => {
  const used = new Set(studentCourses.map((c) => c.semesterId));
  return [
    { id: 'all', name: '全部学期' },
    ...semesters.filter((s) => used.has(s.id)).map((s) => ({ id: s.id, name: s.name })),
  ];
});

const filtered = computed(() => (
  semesterId.value === 'all'
    ? studentCourses
    : studentCourses.filter((c) => c.semesterId === semesterId.value)
));
</script>
