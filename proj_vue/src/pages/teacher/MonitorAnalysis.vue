<template>
  <TeacherLayout>
    <!-- ── 单小组详情视图 ── -->
    <div v-if="selectedGroup" class="space-y-5">
      <!-- 顶部返回 + 标题 -->
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
          @click="selectedGroup = null"
        >
          <ArrowLeft :size="17" />返回总览
        </button>
        <span class="text-muted-foreground">/</span>
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
            {{ selectedGroup.name[0] }}
          </div>
          <span class="font-bold text-foreground text-lg">{{ selectedGroup.name }}</span>
        </div>
      </div>

      <!-- 任务选择器 -->
      <div class="flex items-center gap-3 flex-wrap">
        <span class="text-sm font-medium text-muted-foreground shrink-0">查看任务：</span>
        <div class="flex gap-2 flex-wrap">
          <button
            v-for="t in classTasks"
            :key="t.id"
            type="button"
            class="h-8 px-3 rounded-full text-xs font-medium transition-colors border"
            :class="selectedTaskId === t.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-white text-muted-foreground border-border hover:border-primary/40'"
            @click="selectedTaskId = t.id"
          >
            {{ t.name }}
          </button>
          <span v-if="!classTasks.length" class="text-xs text-muted-foreground">该教学班暂无任务</span>
        </div>
      </div>

      <!-- 小组基本信息 -->
      <div class="bg-white rounded-2xl border border-border p-5">
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold shrink-0">
              {{ selectedGroup.name[0] }}
            </div>
            <div>
              <div class="font-bold text-foreground text-lg">{{ selectedGroup.name }}</div>
              <div class="text-sm text-muted-foreground mt-0.5">组长：{{ selectedGroup.leader }} · {{ selectedGroup.members.length }} 名成员</div>
              <div class="flex flex-wrap gap-1.5 mt-2">
                <span v-for="m in selectedGroup.members" :key="m" class="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{{ m }}</span>
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-3xl font-bold text-foreground">{{ selectedGroup.completionRate }}%</div>
            <div class="text-xs text-muted-foreground mt-0.5">总任务完成率</div>
            <div class="text-lg font-bold text-primary mt-1">{{ selectedGroup.score }} 分</div>
          </div>
        </div>
        <div class="mt-4 h-2 bg-muted rounded-full overflow-hidden">
          <div class="h-full bg-primary rounded-full" :style="{ width: `${selectedGroup.completionRate}%` }" />
        </div>
      </div>

      <!-- 统计卡片 -->
      <div v-if="groupStats" class="grid grid-cols-3 gap-4">
        <div v-for="c in groupStatCards" :key="c.label" class="bg-white rounded-2xl border border-border p-4 flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
            <component :is="c.icon" :size="18" :class="c.color" />
          </div>
          <div>
            <div class="text-xs text-muted-foreground">{{ c.label }}</div>
            <div class="text-lg font-bold text-foreground">{{ c.value }}</div>
          </div>
        </div>
      </div>

      <!-- 图表：参与度折线 + 词云 -->
      <div v-if="groupStats" class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="bg-white rounded-2xl border border-border p-5">
          <div class="text-sm font-semibold text-foreground mb-4">参与度趋势</div>
          <BaseChart :option="groupTrendOption" :height="180" />
        </div>
        <div class="bg-white rounded-2xl border border-border p-5">
          <div class="text-sm font-semibold text-foreground mb-2">讨论词云</div>
          <div v-if="!groupWordCloudItems.length" class="flex items-center justify-center min-h-[100px] text-muted-foreground text-sm">暂无数据</div>
          <div v-else class="flex flex-wrap gap-x-3 gap-y-2 items-center justify-center p-3 min-h-[100px]">
            <span
              v-for="item in groupWordCloudItems"
              :key="item.name"
              :style="item.style"
              class="cursor-default hover:opacity-100 transition-opacity"
              :title="`频率: ${item.value}`"
            >{{ item.name }}</span>
          </div>
        </div>
      </div>

      <!-- 子任务列表 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">任务子项</div>
        <div v-if="groupSubList.length > 0" class="divide-y divide-border">
          <div v-for="st in groupSubList" :key="st.id" class="flex items-center gap-4 px-5 py-3.5">
            <div
              class="w-5 h-5 flex items-center justify-center shrink-0"
              :class="st.status === '已完成' ? 'text-emerald-500' : 'text-amber-500'"
            >
              <CheckCircle2 v-if="st.status === '已完成'" :size="18" />
              <Clock v-else :size="18" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-foreground">{{ st.name }}</div>
              <div class="text-xs text-muted-foreground mt-0.5">负责人：{{ st.assignee }} · 难度：{{ st.difficulty }}</div>
            </div>
            <span class="text-xs text-muted-foreground shrink-0">{{ st.deadline }}</span>
            <span
              class="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
              :class="st.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : st.status === '进行中' ? 'bg-amber-50 text-amber-700' : 'bg-muted text-muted-foreground'"
            >{{ st.status }}</span>
          </div>
        </div>
        <div v-else class="py-8 text-center text-sm text-muted-foreground">该任务暂无子任务数据</div>
      </div>

      <!-- 互评数据（已合并到单任务统计） -->
      <div v-if="peerData" class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="px-5 py-3.5 border-b border-border flex items-center gap-2">
          <span class="font-semibold text-foreground text-sm">互评情况</span>
          <span class="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{{ selectedTaskName }}</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[480px]">
            <thead class="bg-muted/50">
              <tr>
                <th v-for="h in ['成员', '互评平均分', '异常', '评价摘要']" :key="h" class="text-left px-5 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr
                v-for="m in peerData.members"
                :key="m.name"
                class="hover:bg-muted/30 transition-colors"
                :class="m.avgScore < 60 ? 'bg-red-50/40' : ''"
              >
                <td class="px-5 h-12 text-sm font-medium text-foreground whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <div class="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs text-primary font-semibold shrink-0">{{ m.name[0] }}</div>
                    {{ m.name }}
                  </div>
                </td>
                <td class="px-5 h-12 whitespace-nowrap">
                  <span
                    class="text-sm font-bold"
                    :class="m.avgScore < 60 ? 'text-red-600' : m.avgScore >= 85 ? 'text-emerald-600' : 'text-foreground'"
                  >{{ m.avgScore }}分</span>
                </td>
                <td class="px-5 h-12 whitespace-nowrap">
                  <span v-if="m.avgScore < 60" class="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">分数偏低</span>
                  <span v-else class="text-xs text-muted-foreground">—</span>
                </td>
                <td class="px-5 h-12 text-sm text-muted-foreground">{{ m.comment }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 提交记录 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">近期提交</div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[480px]">
            <thead class="bg-muted/50">
              <tr>
                <th v-for="h in ['学生', '文件', '提交时间', '状态', '审核']" :key="h" class="text-left px-4 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="s in groupSubs" :key="s.id" class="hover:bg-muted/30 transition-colors">
                <td class="px-4 h-12 text-sm font-medium text-foreground whitespace-nowrap">{{ s.student }}</td>
                <td class="px-4 h-12 text-sm text-muted-foreground whitespace-nowrap">{{ s.file }}</td>
                <td class="px-4 h-12 text-xs text-muted-foreground whitespace-nowrap">{{ s.time }}</td>
                <td class="px-4 h-12 whitespace-nowrap">
                  <span
                    class="text-xs px-2 py-0.5 rounded-full font-medium"
                    :class="s.status === '已通过' ? 'bg-emerald-50 text-emerald-700' : s.status === '已驳回' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'"
                  >{{ s.status }}</span>
                </td>
                <td class="px-4 h-12 whitespace-nowrap">
                  <div v-if="s.status === '待审核'" class="flex items-center gap-2">
                    <button type="button" class="text-emerald-600 hover:text-emerald-700 transition-colors">
                      <CheckCircle2 :size="16" />
                    </button>
                    <button type="button" class="text-red-500 hover:text-red-600 transition-colors">
                      <XCircle :size="16" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ── 总体视图 ── -->
    <div v-else class="space-y-5">
      <!-- 标题 + 筛选 -->
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 class="text-2xl font-bold text-foreground">监控分析</h1>
          <p class="text-muted-foreground text-sm mt-1">
            选择课程与班级后查看该教学班下每个小组的统计 · 点击小组查看详细分析
          </p>
          <p v-if="selectedClassInfo" class="text-xs text-muted-foreground mt-1">
            {{ selectedClassInfo.courseName }} · {{ selectedClassInfo.classNo }}班
            <span v-if="selectedClassInfo.semester"> · {{ selectedClassInfo.semester }}</span>
            <span v-if="selectedClassInfo.schedule"> · {{ selectedClassInfo.schedule }}</span>
          </p>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <select
            v-model="selectedCourseId"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer min-w-[160px]"
          >
            <option v-for="c in courseOptions" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <select
            v-model="selectedClass"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer min-w-[120px]"
          >
            <option v-for="c in classOptions" :key="c.id" :value="c.id">{{ c.classNo }}班</option>
          </select>
        </div>
      </div>

      <!-- 小组卡片 -->
      <div v-if="classGroups.length" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <button
          v-for="g in classGroups"
          :key="g.id"
          type="button"
          class="bg-white rounded-2xl border border-border p-5 hover:border-primary/40 hover:shadow-sm transition-all hover:-translate-y-0.5 text-left group"
          @click="openGroup(g)"
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-foreground text-base">{{ g.name }}</h3>
            <div class="flex items-center gap-2">
              <span class="text-sm font-semibold text-primary">{{ g.score }} 分</span>
              <ChevronRight :size="14" class="text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
          </div>
          <div class="flex items-center gap-2 mb-4">
            <div class="flex -space-x-2">
              <div v-for="m in g.members" :key="m" class="w-8 h-8 rounded-full bg-muted border-2 border-white flex items-center justify-center text-xs text-foreground font-medium">{{ m[0] }}</div>
            </div>
            <span class="text-xs text-muted-foreground ml-1">{{ g.members.length }} 名成员</span>
          </div>
          <div class="mb-3">
            <div class="flex justify-between mb-1.5">
              <span class="text-xs text-muted-foreground">任务完成率</span>
              <span class="text-xs font-semibold text-foreground">{{ g.completionRate }}%</span>
            </div>
            <div class="h-2 bg-muted rounded-full overflow-hidden">
              <div class="h-full bg-primary rounded-full transition-all" :style="{ width: `${g.completionRate}%` }" />
            </div>
          </div>
          <div class="text-xs text-muted-foreground">当前任务：<span class="text-foreground">{{ g.currentTask }}</span></div>
        </button>
      </div>
      <div v-else class="bg-white rounded-2xl border border-border py-14 text-center text-sm text-muted-foreground">
        {{ teachingClasses.length ? '该教学班暂无小组' : '暂无教学班' }}
      </div>

      <!-- 图表区 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <!-- 完成率对比 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <h3 class="font-semibold text-foreground mb-4">小组任务完成率对比</h3>
          <BaseChart :option="progressOption" :height="200" />
        </div>

        <!-- 积分排行 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center gap-2 px-5 py-4 border-b border-border">
            <Trophy :size="18" class="text-amber-500" />
            <h3 class="font-semibold text-foreground">小组积分排行</h3>
          </div>
          <div class="divide-y divide-border">
            <div v-for="r in classRanking" :key="r.rank" class="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors">
              <div
                class="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                :class="r.rank === 1 ? 'bg-amber-400 text-white' : r.rank === 2 ? 'bg-slate-300 text-white' : r.rank === 3 ? 'bg-amber-600 text-white' : 'bg-muted text-muted-foreground'"
              >{{ r.rank }}</div>
              <div class="flex-1 min-w-0 font-medium text-foreground">{{ r.group }}</div>
              <div class="text-foreground font-semibold">{{ r.score }}</div>
              <div
                class="text-xs font-medium w-10 text-right"
                :class="r.delta.startsWith('+') && r.delta !== '+0' ? 'text-emerald-600' : r.delta === '+0' ? 'text-muted-foreground' : 'text-red-500'"
              >{{ r.delta }}</div>
            </div>
            <div v-if="!classRanking.length" class="py-8 text-center text-sm text-muted-foreground">暂无小组数据</div>
          </div>
        </div>

        <!-- 参与度趋势 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <h3 class="font-semibold text-foreground mb-4">小组参与度趋势</h3>
          <BaseChart :option="participationOption" :height="200" />
        </div>

        <!-- 词云 -->
        <div class="bg-white rounded-2xl border border-border p-5">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-semibold text-foreground">讨论词云</h3>
            <span class="text-xs text-muted-foreground">本教学班高频关键词</span>
          </div>
          <div v-if="!wordCloudItems.length" class="flex items-center justify-center min-h-[100px] text-muted-foreground text-sm">暂无数据</div>
          <div v-else class="flex flex-wrap gap-x-3 gap-y-2 items-center justify-center p-3 min-h-[100px]">
            <span
              v-for="item in wordCloudItems"
              :key="item.name"
              :style="item.style"
              class="cursor-default hover:opacity-100 transition-opacity"
              :title="`频率: ${item.value}`"
            >{{ item.name }}</span>
          </div>
        </div>
      </div>

      <!-- ── 任务总览列表（强化） ── -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex items-center gap-2 px-5 py-4 border-b border-border">
          <ListChecks :size="17" class="text-primary" />
          <h3 class="font-semibold text-foreground">任务总览</h3>
          <span class="ml-auto text-xs text-muted-foreground">共 {{ classTasks.length }} 个任务</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[700px]">
            <thead class="bg-muted/50">
              <tr>
                <th v-for="h in ['任务名称', '类型', '截止时间', '互评', '完成率', '子任务', '状态']" :key="h" class="text-left px-4 h-11 text-muted-foreground text-xs font-medium whitespace-nowrap">{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="t in classTasks" :key="t.id" class="hover:bg-muted/30 transition-colors">
                <td class="px-4 h-13 py-3 whitespace-nowrap">
                  <div class="font-medium text-foreground text-sm">{{ t.name }}</div>
                  <div class="text-xs text-muted-foreground mt-0.5">章节：{{ t.chapter }}</div>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <span
                    class="text-xs px-2 py-0.5 rounded-full font-medium"
                    :class="t.type === '程序' ? 'bg-violet-50 text-violet-700' : t.type === '讨论' ? 'bg-blue-50 text-blue-700' : 'bg-muted text-muted-foreground'"
                  >{{ t.type }}</span>
                </td>
                <td class="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">{{ t.deadline }}</td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <span class="text-xs font-medium" :class="t.peerReview ? 'text-emerald-600' : 'text-muted-foreground'">{{ t.peerReview ? '开启' : '关闭' }}</span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <div class="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div class="h-full bg-primary rounded-full" :style="{ width: `${taskRate(t)}%` }" />
                    </div>
                    <span
                      class="text-xs font-semibold"
                      :class="taskRate(t) >= 80 ? 'text-emerald-600' : taskRate(t) >= 50 ? 'text-amber-600' : 'text-red-500'"
                    >{{ taskRate(t) }}%</span>
                  </div>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <div v-if="subTasksFor(t.id).length > 0" class="flex items-center gap-2">
                    <span class="text-sm text-foreground font-medium">{{ doneCountFor(t.id) }}/{{ subTasksFor(t.id).length }}</span>
                    <div class="flex gap-0.5">
                      <div
                        v-for="(st, i) in subTasksFor(t.id).slice(0, 6)"
                        :key="i"
                        class="w-2.5 h-2.5 rounded-full"
                        :class="st.status === '已完成' ? 'bg-emerald-500' : st.status === '进行中' ? 'bg-amber-400' : 'bg-muted-foreground/30'"
                        :title="`${st.name}: ${st.status}`"
                      />
                      <span v-if="subTasksFor(t.id).length > 6" class="text-xs text-muted-foreground">+{{ subTasksFor(t.id).length - 6 }}</span>
                    </div>
                  </div>
                  <span v-else class="text-xs text-muted-foreground">—</span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                  <span
                    class="text-xs px-2.5 py-1 rounded-full font-medium"
                    :class="t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : t.status === '已逾期' ? 'bg-red-50 text-red-600' : t.status === '未开始' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'"
                  >{{ t.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import BaseChart from '@/components/charts/BaseChart.vue';
import {
  groups, teachingClasses, tasks, subTasks,
  submissions, taskGroupAnalytics, taskPeerReviewData,
} from '@/data/appData';
import {
  Trophy, ArrowLeft, Users, CheckCircle, TrendingUp,
  Clock, ChevronRight, CheckCircle2, XCircle, ListChecks,
} from 'lucide-vue-next';
import { COLORS, lineOption, barOption } from '@/lib/charts';

const WEEKS = ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'];

// ── 词云 ──────────────────────────────────────────────────────────────
const buildWordCloud = (data) => {
  if (!data || !data.length) return [];
  const max = Math.max(...data.map((d) => d.value));
  const min = Math.min(...data.map((d) => d.value));
  const WC_COLORS = ['hsl(215,33%,17%)', 'hsl(142,71%,35%)', 'hsl(43,96%,46%)', 'hsl(215,60%,50%)', 'hsl(0,72%,51%)'];
  // 打乱排列顺序，避免大字都堆在一起
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  return shuffled.map((item, i) => {
    const ratio = max === min ? 0.5 : (item.value - min) / (max - min);
    // 字号：12px ~ 28px，按频率线性插值
    const fontSize = Math.round(12 + ratio * 16);
    const fontWeight = ratio > 0.6 ? 700 : ratio > 0.3 ? 600 : 400;
    const color = WC_COLORS[i % WC_COLORS.length];
    const opacity = 0.55 + ratio * 0.45;
    return { name: item.name, value: item.value, style: { fontSize: `${fontSize}px`, fontWeight, color, opacity } };
  });
};

// ── 主状态：课程库 → 教学班 → 小组 ─────────────────────────────────────
const selectedCourseId = ref(teachingClasses[0]?.catalogId ?? '');
const classOptions = computed(() => teachingClasses.filter((c) => c.catalogId === selectedCourseId.value));
const selectedClass = ref(classOptions.value[0]?.id ?? '');
const selectedGroup = ref(null);
const selectedTaskId = ref('');

const courseOptions = computed(() => {
  const map = new Map();
  for (const c of teachingClasses) {
    const key = c.catalogId || c.courseId;
    if (!map.has(key)) map.set(key, { id: key, name: c.courseName || c.name });
  }
  return [...map.values()];
});

const selectedClassInfo = computed(() => teachingClasses.find((c) => c.id === selectedClass.value));
const activeCourseId = computed(() => selectedClassInfo.value?.courseId || '');

// 当前所选教学班下的数据
const classTasks = computed(() => tasks.filter((t) => t.courseId === activeCourseId.value));
const classGroups = computed(() => groups.filter((g) => g.courseId === activeCourseId.value));
const classGroupIds = computed(() => new Set(classGroups.value.map((g) => g.id)));

// 教学班数据异步到达后补默认选择
watch(
  () => teachingClasses.length,
  () => {
    if (!teachingClasses.length) return;
    if (!selectedCourseId.value) selectedCourseId.value = teachingClasses[0].catalogId || teachingClasses[0].courseId;
    if (!selectedClass.value) selectedClass.value = classOptions.value[0]?.id ?? '';
    if (!selectedTaskId.value) selectedTaskId.value = classTasks.value[0]?.id ?? '';
  },
  { immediate: true },
);

watch(selectedCourseId, () => {
  if (!classOptions.value.some((c) => c.id === selectedClass.value)) {
    selectedClass.value = classOptions.value[0]?.id ?? '';
  }
});

watch(selectedClass, () => {
  selectedGroup.value = null;
  selectedTaskId.value = classTasks.value[0]?.id ?? '';
});

const openGroup = (g) => {
  selectedGroup.value = g;
  selectedTaskId.value = classTasks.value[0]?.id ?? '';
};

// ── 单小组详情（限定在该教学班与小组内） ────────────────────────────────
const groupStats = computed(() =>
  (taskGroupAnalytics[selectedTaskId.value] ?? []).find((g) => g.groupId === selectedGroup.value?.id),
);
const peerData = computed(() =>
  (taskPeerReviewData[selectedTaskId.value] ?? []).find((g) => g.groupId === selectedGroup.value?.id),
);
const groupSubList = computed(() =>
  subTasks.filter((st) => st.taskId === selectedTaskId.value && st.groupId === selectedGroup.value?.id),
);
const groupSubs = computed(() => {
  const group = selectedGroup.value;
  if (!group) return [];
  return submissions.filter((s) => s.taskId === selectedTaskId.value &&
    (s.groupId === group.id || (!s.groupId && group.members.includes(s.student))));
});
const selectedTaskName = computed(() => classTasks.value.find((t) => t.id === selectedTaskId.value)?.name ?? '');

const groupStatCards = computed(() => {
  if (!groupStats.value) return [];
  return [
    { label: '当前任务完成率', value: `${groupStats.value.completionRate}%`, icon: CheckCircle, color: 'text-emerald-600' },
    { label: '组员数量', value: selectedGroup.value?.members.length, icon: Users, color: 'text-primary' },
    { label: '积分', value: selectedGroup.value?.score, icon: TrendingUp, color: 'text-amber-600' },
  ];
});

const groupTrendOption = computed(() => {
  const option = lineOption({
    categories: WEEKS,
    series: [
      {
        name: '参与度',
        data: WEEKS.map((w, i) => groupStats.value?.participationTrend[i] ?? 0),
        color: COLORS.primary,
      },
    ],
    yMax: 100,
  });
  option.series[0].symbol = 'circle';
  option.series[0].symbolSize = 6;
  return option;
});

const groupWordCloudItems = computed(() => buildWordCloud(groupStats.value?.wordCloud ?? []));

// ── 总体视图（按所选教学班过滤） ────────────────────────────────────────
const classRanking = computed(() =>
  classGroups.value
    .slice()
    .sort((a, b) => b.score - a.score)
    .map((g, i) => ({ rank: i + 1, group: g.name, score: g.score, delta: '+0' })),
);

const progressData = computed(() =>
  classGroups.value.map((g) => ({ name: g.name, rate: Math.round(g.completionRate) })),
);

const progressOption = computed(() =>
  barOption({
    categories: progressData.value.map((d) => d.name),
    series: [{ name: '完成率', data: progressData.value.map((d) => d.rate), color: COLORS.primary }],
    yMax: 100,
    barMaxWidth: 26,
  }),
);

const avgOf = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

// 每个小组在本教学班各任务上的平均参与度趋势
const groupTrendSeries = computed(() =>
  classGroups.value.map((g) => {
    const trends = classTasks.value
      .map((t) => (taskGroupAnalytics[t.id] ?? []).find((a) => a.groupId === g.id)?.participationTrend)
      .filter(Boolean);
    return {
      name: g.name,
      data: WEEKS.map((_, i) => (trends.length
        ? Math.round(trends.reduce((sum, arr) => sum + (arr[i] ?? 0), 0) / trends.length)
        : 0)),
    };
  }),
);

const classAvgTrend = computed(() => WEEKS.map((_, i) => (groupTrendSeries.value.length
  ? Math.round(groupTrendSeries.value.reduce((sum, g) => sum + (g.data[i] ?? 0), 0) / groupTrendSeries.value.length)
  : 0)));

const topTrendSeries = computed(() =>
  groupTrendSeries.value.slice().sort((a, b) => avgOf(b.data) - avgOf(a.data)).slice(0, 2));

const participationOption = computed(() => ({
  grid: { left: 8, right: 12, top: 32, bottom: 34, containLabel: true },
  tooltip: {
    trigger: 'axis',
    backgroundColor: '#fff',
    borderColor: COLORS.grid,
    borderWidth: 1,
    borderRadius: 12,
    padding: [8, 12],
    textStyle: { color: '#0f172a', fontSize: 12 },
    extraCssText: 'box-shadow: 0 4px 16px rgba(15,23,42,0.08);',
  },
  legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: COLORS.tick, fontSize: 12 } },
  xAxis: {
    type: 'category',
    data: WEEKS,
    boundaryGap: true,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: COLORS.tick, fontSize: 11 },
    splitLine: { show: false },
  },
  yAxis: {
    type: 'value',
    max: 100,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: COLORS.tick, fontSize: 11 },
    splitLine: { lineStyle: { color: COLORS.grid, type: 'dashed' } },
  },
  series: [
    {
      name: '教学班平均',
      type: 'bar',
      data: classAvgTrend.value,
      barMaxWidth: 22,
      itemStyle: { color: 'rgba(30, 41, 59, 0.55)', borderRadius: [4, 4, 0, 0] },
    },
    {
      name: topTrendSeries.value[0]?.name || '小组A',
      type: 'line',
      data: topTrendSeries.value[0]?.data ?? WEEKS.map(() => 0),
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2.5, color: COLORS.green },
      itemStyle: { color: COLORS.green },
    },
    {
      name: topTrendSeries.value[1]?.name || '小组B',
      type: 'line',
      data: topTrendSeries.value[1]?.data ?? WEEKS.map(() => 0),
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2, color: COLORS.amber, type: 'dashed' },
      itemStyle: { color: COLORS.amber },
    },
  ],
}));

// 本教学班全部小组的词云聚合
const wordCloudItems = computed(() => {
  const counter = new Map();
  for (const task of classTasks.value) {
    for (const entry of taskGroupAnalytics[task.id] ?? []) {
      if (!classGroupIds.value.has(entry.groupId)) continue;
      for (const w of entry.wordCloud ?? []) {
        counter.set(w.name, (counter.get(w.name) ?? 0) + (w.value ?? 0));
      }
    }
  }
  return buildWordCloud([...counter].map(([name, value]) => ({ name, value })));
});

// ── 任务子项（限定在该教学班的小组内） ──────────────────────────────────
const subTasksFor = (taskId) =>
  subTasks.filter((st) => st.taskId === taskId && classGroupIds.value.has(st.groupId));
const doneCountFor = (taskId) => subTasksFor(taskId).filter((st) => st.status === '已完成').length;
const taskRate = (task) => {
  const list = subTasksFor(task.id);
  if (!list.length) return Math.round(task.completionRate || 0);
  return Math.round((list.filter((st) => st.status === '已完成').length / list.length) * 100);
};
</script>

