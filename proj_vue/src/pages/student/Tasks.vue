<template>
  <StudentLayout title="我的任务">
    <div class="px-4 py-4 space-y-4">
      <!-- 标题 -->
      <div class="flex items-start justify-between">
        <div>
          <h1 class="text-xl font-bold text-foreground">我的任务</h1>
          <p class="text-muted-foreground text-sm mt-0.5">
            共 {{ taskList.length }} 项任务<span v-if="ongoingCount > 0" class="ml-2 text-primary font-medium">· {{ ongoingCount }} 项进行中</span><span v-if="urgentCount > 0" class="ml-2 text-red-600 font-medium">· {{ urgentCount }} 项即将截止</span>
          </p>
        </div>
      </div>

      <div class="space-y-3">
        <!-- 筛选栏（按大任务状态） -->
        <div class="bg-white rounded-2xl border border-border p-3 flex gap-1.5 flex-wrap">
          <button
            v-for="s in filterOptions"
            :key="s"
            type="button"
            :class="[
              'h-8 px-3 rounded-xl text-xs font-medium transition-colors border',
              filter === s
                ? 'bg-primary text-primary-foreground border-primary'
                : 'border-border text-muted-foreground hover:border-primary/40',
            ]"
            @click="filter = s"
          >
            {{ s === 'all' ? '全部' : s }}
          </button>
        </div>

        <!-- 大任务列表：不逐条列出子任务 -->
        <div class="space-y-2">
          <div
            v-if="filteredTasks.length === 0"
            class="bg-white rounded-2xl border border-border p-8 text-center text-muted-foreground text-sm"
          >
            暂无任务
          </div>
          <button
            v-for="item in filteredTasks"
            :key="item.task.id"
            type="button"
            class="w-full bg-white rounded-2xl border border-border p-4 hover:border-primary/40 hover:shadow-sm transition-all text-left group"
            @click="router.push(`/student/tasks/${item.task.id}`)"
          >
            <div class="flex items-start gap-3">
              <div class="mt-0.5 shrink-0">
                <CheckSquare :size="16" class="text-primary" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                    {{ item.task.name }}
                  </span>
                  <span class="text-xs px-1.5 py-0.5 rounded-full font-medium" :class="diffCls(item.task.difficulty)">
                    {{ item.task.difficulty }}
                  </span>
                  <span
                    v-if="item.isUrgent"
                    class="text-xs text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full font-medium"
                  >
                    {{ item.daysLeft === 0 ? '今日截止' : item.daysLeft + '天后截止' }}
                  </span>
                </div>
                <div class="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground flex-wrap">
                  <span class="text-primary/80 font-medium">{{ item.task.course }}</span>
                  <span>·</span>
                  <span>{{ item.task.type }}</span>
                  <span>·</span>
                  <span class="flex items-center gap-0.5"><Clock :size="10" />截止 {{ item.task.deadline }}</span>
                </div>
              </div>
              <div class="flex flex-col items-end gap-1 shrink-0">
                <span class="text-xs px-2.5 py-1 rounded-full font-medium" :class="statusCls(item.task.status)">
                  {{ item.task.status }}
                </span>
                <ChevronRight :size="14" class="text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          </button>
        </div>

        <!-- 日历 -->
        <div class="bg-white rounded-2xl border border-border p-4">
          <!-- 导航 -->
          <div class="flex items-center justify-between mb-3">
            <button
              type="button"
              class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground"
              @click="viewDate = new Date(year, month - 1, 1)"
            >
              <ChevronLeft :size="15" />
            </button>
            <div class="flex items-center gap-2">
              <span class="font-semibold text-foreground text-sm">{{ year }} 年 {{ MONTHS[month] }}</span>
              <button
                v-if="!isCurrentMonth"
                type="button"
                class="flex items-center gap-1 h-5 px-2 rounded-lg bg-primary/10 text-primary text-xs hover:bg-primary/20 transition-colors"
                @click="viewDate = new Date(today.getFullYear(), today.getMonth(), 1)"
              >
                <CalendarDays :size="10" />今
              </button>
            </div>
            <button
              type="button"
              class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground"
              @click="viewDate = new Date(year, month + 1, 1)"
            >
              <ChevronRight :size="15" />
            </button>
          </div>
          <!-- 星期标题 -->
          <div class="grid grid-cols-7 mb-1">
            <div v-for="w in WEEKDAYS" :key="w" class="text-center text-xs text-muted-foreground font-medium py-0.5">{{ w }}</div>
          </div>
          <!-- 日期格 -->
          <div class="grid grid-cols-7 gap-y-0.5">
            <div v-for="(d, i) in cells" :key="i" class="flex items-center justify-center">
              <span v-if="d === null" />
              <div
                v-else
                class="w-7 h-7 flex items-center justify-center rounded-full text-xs font-medium relative"
                :class="cellCls(d)"
              >
                {{ d }}
                <span v-if="isDeadline(d) && !isToday(d)" class="absolute bottom-0.5 w-1 h-1 rounded-full bg-red-500" />
              </div>
            </div>
          </div>
          <!-- 图例 -->
          <div class="flex items-center gap-4 mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-primary inline-block" />今天</span>
            <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-red-300 inline-block" />截止日</span>
          </div>
        </div>

        <!-- 即将截止（大任务） -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="px-4 py-3 border-b border-border text-sm font-semibold text-foreground">即将截止</div>
          <div class="divide-y divide-border">
            <button
              v-for="item in upcomingList"
              :key="item.task.id"
              type="button"
              class="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left"
              @click="router.push(`/student/tasks/${item.task.id}`)"
            >
              <div
                class="w-2 h-2 rounded-full shrink-0"
                :class="item.d <= 1 ? 'bg-red-500' : item.d <= 3 ? 'bg-amber-400' : 'bg-emerald-400'"
              />
              <div class="flex-1 min-w-0">
                <div class="text-xs font-medium text-foreground truncate">{{ item.task.name }}</div>
                <div class="text-xs text-muted-foreground mt-0.5">{{ item.task.course }}</div>
              </div>
              <span
                class="text-xs font-medium shrink-0"
                :class="item.d <= 1 ? 'text-red-600' : item.d <= 3 ? 'text-amber-600' : 'text-muted-foreground'"
              >
                {{ item.d === 0 ? '今天' : item.d + '天' }}
              </span>
            </button>
            <div v-if="upcomingList.length === 0" class="px-4 py-4 text-xs text-muted-foreground text-center">近7天无截止任务</div>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import { studentTasks } from '@/data/appData';
import { ChevronLeft, ChevronRight, CalendarDays, CheckSquare, Clock } from 'lucide-vue-next';

// ── 关键节点日历（精简版）────────────────────────────────
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月',
                '七月', '八月', '九月', '十月', '十一月', '十二月'];

// ── 状态样式 ────────────────────────────────────────────
const STATUS_STYLES = {
  已评分: 'bg-emerald-50 text-emerald-700',
  已提交: 'bg-blue-50 text-blue-700',
  已通过: 'bg-emerald-50 text-emerald-700',
  进行中: 'bg-amber-50 text-amber-700',
  待审核: 'bg-amber-50 text-amber-700',
  未开始: 'bg-muted text-muted-foreground',
  已逾期: 'bg-red-50 text-red-600',
  已完成: 'bg-emerald-50 text-emerald-700',
};

const DIFF_CLS = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};

function statusCls(s) {
  return STATUS_STYLES[s] ?? 'bg-muted text-muted-foreground';
}

function diffCls(d) {
  return DIFF_CLS[d] ?? 'bg-muted text-muted-foreground';
}

// ── 主页面 ───────────────────────────────────────────────
const router = useRouter();
const filter = ref('all');
const filterOptions = ['all', '进行中', '未开始', '已提交', '已评分', '已完成'];

const taskList = computed(() => studentTasks);

const ongoingCount = computed(() => taskList.value.filter((t) => t.status === '进行中').length);

// 按大任务状态筛选（进行中的任务只展示大任务本身）
const filteredTasks = computed(() =>
  taskList.value
    .filter((t) => filter.value === 'all' || t.status === filter.value)
    .map((task) => {
      const daysLeft = Math.ceil((new Date(task.deadline).getTime() - Date.now()) / 86400000);
      return {
        task,
        daysLeft,
        isUrgent: daysLeft >= 0 && daysLeft <= 3 && task.status !== '已完成',
      };
    }),
);

const deadlines = computed(() => taskList.value.map((t) => t.deadline).filter(Boolean));

const urgentCount = computed(() => taskList.value.filter((t) => {
  const days = Math.ceil((new Date(t.deadline).getTime() - Date.now()) / 86400000);
  return days >= 0 && days <= 3 && t.status !== '已完成';
}).length);

// ── 日历状态 ─────────────────────────────────────────────
const today = new Date();
const viewDate = ref(new Date(today.getFullYear(), today.getMonth(), 1));
const year = computed(() => viewDate.value.getFullYear());
const month = computed(() => viewDate.value.getMonth());
const firstDay = computed(() => new Date(year.value, month.value, 1).getDay());
const daysInMonth = computed(() => new Date(year.value, month.value + 1, 0).getDate());
const isCurrentMonth = computed(
  () => year.value === today.getFullYear() && month.value === today.getMonth(),
);

const deadlineSet = computed(() => new Set(
  deadlines.value.map((d) => {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
  }),
));

const cells = computed(() => {
  const result = [];
  for (let i = 0; i < firstDay.value; i++) result.push(null);
  for (let d = 1; d <= daysInMonth.value; d++) result.push(d);
  return result;
});

function isDeadline(d) {
  return deadlineSet.value.has(`${year.value}-${month.value}-${d}`);
}

function isToday(d) {
  return d === today.getDate() && isCurrentMonth.value;
}

function cellCls(d) {
  if (isToday(d)) return 'bg-primary text-primary-foreground';
  if (isDeadline(d)) return 'bg-red-50 text-red-600 border border-red-200';
  return 'text-foreground hover:bg-muted/50';
}

// ── 即将截止（大任务）────────────────────────────────────
const upcomingList = computed(() =>
  [...taskList.value]
    .filter((t) => {
      const d = Math.ceil((new Date(t.deadline).getTime() - Date.now()) / 86400000);
      return d >= 0 && d <= 7 && t.status !== '已完成';
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4)
    .map((task) => ({
      task,
      d: Math.ceil((new Date(task.deadline).getTime() - Date.now()) / 86400000),
    })),
);
</script>
