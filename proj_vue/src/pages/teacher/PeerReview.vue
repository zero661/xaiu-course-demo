<template>
  <TeacherLayout>
    <div class="space-y-5">
      <!-- 标题 + 筛选器 -->
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 class="text-2xl font-bold text-foreground">互评管理</h1>
          <p class="text-muted-foreground text-sm mt-1">按教学班 · 任务 · 小组查看互评矩阵</p>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <select
            v-model="selectedClass"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
          >
            <option v-for="c in teachingClasses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <select
            :value="selectedTaskId"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer min-w-[180px]"
            @change="onTaskChange($event.target.value)"
          >
            <option v-for="t in classTasks" :key="t.id" :value="t.id">{{ t.name }}</option>
          </select>
          <select
            v-if="taskGroups.length > 0"
            :value="selectedGroupId || taskGroups[0]?.groupId"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
            @change="onGroupChange($event.target.value)"
          >
            <option v-for="g in taskGroups" :key="g.groupId" :value="g.groupId">{{ g.groupName }}</option>
          </select>
        </div>
      </div>

      <div v-if="!currentGroup" class="bg-white rounded-2xl border border-border py-16 text-center text-muted-foreground text-sm">
        该任务暂无互评数据
      </div>
      <div v-else class="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <!-- 左侧：成员平均分 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="px-4 py-3.5 border-b border-border flex items-center gap-2">
            <Users :size="15" class="text-muted-foreground" />
            <span class="font-semibold text-foreground text-sm">成员平均分</span>
          </div>
          <div class="divide-y divide-border">
            <div
              v-for="m in members"
              :key="m.name"
              class="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
            >
              <div class="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold shrink-0">
                {{ m.name[0] }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-foreground">{{ m.name }}</div>
                <div class="text-xs text-muted-foreground mt-0.5 truncate">{{ m.comment }}</div>
              </div>
              <div class="text-sm font-bold px-2 py-0.5 rounded-lg" :class="scoreColor(m.avgScore)">
                {{ m.avgScore }}
              </div>
            </div>
          </div>
        </div>

        <!-- 中间：互评矩阵 -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-border overflow-hidden">
          <div class="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">
            互评矩阵 <span class="font-normal text-muted-foreground ml-1">（行→评分者，列→被评者）</span>
          </div>
          <div class="overflow-x-auto p-4">
            <template v-if="memberNames.length > 0">
              <table class="w-full min-w-max border-collapse">
                <thead>
                  <tr>
                    <th class="w-16 text-xs text-muted-foreground font-medium py-2 pr-3 whitespace-nowrap text-right">评 ↓ / 被评 →</th>
                    <th
                      v-for="n in memberNames"
                      :key="n"
                      class="text-xs text-muted-foreground font-medium px-2 py-2 whitespace-nowrap text-center w-14"
                    >{{ n.slice(0, 2) }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="from in memberNames" :key="from">
                    <td class="text-xs font-medium text-foreground py-1.5 pr-3 text-right whitespace-nowrap">{{ from.slice(0, 2) }}</td>
                    <td v-for="to in memberNames" :key="to" class="px-1.5 py-1 text-center">
                      <span
                        v-if="from !== to"
                        class="inline-flex items-center justify-center w-10 h-8 text-xs rounded-lg font-medium"
                        :class="scoreColor(matrix[from]?.[to] ?? 80)"
                      >
                        {{ matrix[from]?.[to] ?? '--' }}
                      </span>
                      <span v-else class="inline-flex items-center justify-center w-10 h-8 text-xs text-muted-foreground/30">--</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <!-- 图例 -->
              <div class="flex items-center gap-3 mt-3 flex-wrap">
                <div v-for="l in legend" :key="l.label" class="flex items-center gap-1.5">
                  <span class="w-6 h-4 rounded text-xs flex items-center justify-center font-medium" :class="l.cls" />
                  <span class="text-xs text-muted-foreground">{{ l.label }}</span>
                </div>
              </div>
            </template>
            <div v-else class="py-10 text-center text-sm text-muted-foreground">暂无互评数据</div>
          </div>
        </div>

        <!-- 右侧：异常检测 + 统计 -->
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center gap-2 px-4 py-3.5 border-b border-border">
            <AlertTriangle :size="15" class="text-amber-500" />
            <span class="font-semibold text-foreground text-sm">异常评分检测</span>
          </div>
          <div class="p-4 space-y-3">
            <template v-if="abnormals.length > 0">
              <div v-for="(r, i) in abnormals" :key="i" class="p-3 rounded-xl bg-red-50 border border-red-100">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-semibold text-red-700">分数：{{ r.score }}</span>
                  <span class="text-xs text-red-500 bg-red-100 px-2 py-0.5 rounded-full">异常</span>
                </div>
                <div class="text-xs text-red-600">评分者：匿名</div>
                <div class="text-xs text-red-600">被评者：{{ r.to }}</div>
              </div>
            </template>
            <div v-else class="text-sm text-muted-foreground text-center py-6">暂无异常评分</div>
            <div class="mt-4 p-3 rounded-xl bg-muted/50 space-y-1">
              <div class="text-xs font-medium text-foreground mb-2">评分统计</div>
              <div v-for="s in statRows" :key="s.label" class="flex justify-between text-xs text-muted-foreground">
                <span>{{ s.label }}</span>
                <span class="font-medium text-foreground" :class="s.color">{{ s.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import { teachingClasses, tasks, taskPeerReviewData, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { AlertTriangle, Users } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const selectedClass = ref(teachingClasses[0]?.id || '');
const selectedTaskId = ref('');
const selectedGroupId = ref('');

const selectedClassInfo = computed(() => teachingClasses.find((c) => c.id === selectedClass.value));

// 当前教学班下的任务
const classTasks = computed(() => {
  const courseId = selectedClassInfo.value?.courseId;
  return courseId ? tasks.filter((t) => t.courseId === courseId) : [];
});
watch(classTasks, (list) => {
  if (!list.some((t) => t.id === selectedTaskId.value)) {
    selectedTaskId.value = list[0]?.id || '';
    selectedGroupId.value = '';
  }
}, { immediate: true });

// 当前任务下的所有小组互评数据
const taskGroups = computed(() => taskPeerReviewData[selectedTaskId.value] ?? []);

// 选中的小组（默认取第一个）
const currentGroup = computed(() => {
  if (selectedGroupId.value) return taskGroups.value.find((g) => g.groupId === selectedGroupId.value) ?? taskGroups.value[0];
  return taskGroups.value[0];
});

const members = computed(() => currentGroup.value?.members ?? []);
const memberNames = computed(() => members.value.map((m) => m.name));

// 构建互评矩阵
const matrix = computed(() => {
  const m = {};
  for (const member of members.value) {
    m[member.name] = { ...member.scores };
  }
  return m;
});

// 异常检测（分数 < 60）
const abnormals = computed(() =>
  members.value.flatMap((m) =>
    Object.entries(m.scores)
      .filter(([, v]) => v < 60)
      .map(([to, score]) => ({ from: m.name, to, score }))
  )
);

const statRows = computed(() => [
  { label: '参与人数', value: members.value.length, color: '' },
  { label: '完成互评', value: members.value.length, color: '' },
  { label: '平均分', value: members.value.length > 0 ? Math.round(members.value.reduce((a, m) => a + m.avgScore, 0) / members.value.length) : '--', color: '' },
  { label: '异常评分', value: abnormals.value.length, color: abnormals.value.length > 0 ? 'text-red-600' : '' },
]);

const legend = [
  { label: '90+', cls: 'bg-emerald-100 text-emerald-800' },
  { label: '75-89', cls: 'bg-blue-50 text-blue-700' },
  { label: '60-74', cls: 'bg-amber-50 text-amber-700' },
  { label: '<60', cls: 'bg-red-50 text-red-600' },
];

const scoreColor = (score) => {
  if (score >= 90) return 'bg-emerald-100 text-emerald-800';
  if (score >= 75) return 'bg-blue-50 text-blue-700';
  if (score >= 60) return 'bg-amber-50 text-amber-700';
  return 'bg-red-50 text-red-600';
};

const onTaskChange = (value) => {
  selectedTaskId.value = value;
  selectedGroupId.value = '';
};

const onGroupChange = (value) => {
  selectedGroupId.value = value;
};

// ── 互评活动写操作 ──
const createPeerReviewSession = async ({ taskId, courseId, title, startAt, endAt }) => {
  try {
    const res = await http.post('/peer-reviews/sessions', { taskId, courseId, title, startAt, endAt });
    await refreshAppData();
    toast.success(`互评活动「${title}」已创建`);
    return res?.data ?? null;
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
    return null;
  }
};

const updatePeerReviewSessionStatus = async (sessionId, status) => {
  try {
    await http.patch(`/peer-reviews/sessions/${sessionId}/status`, { status });
    await refreshAppData();
    toast.success(status === '已结束' ? '互评已结束' : '互评已开启');
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

const fetchPeerReviewResults = async (taskId) => {
  try {
    const res = await http.get('/peer-reviews/results', { params: { taskId } });
    return res?.data ?? null;
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
    return null;
  }
};
</script>
