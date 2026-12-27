<template>
  <TeacherLayout>
    <div class="space-y-5">
      <!-- 顶部：标题 + 教学班选择 -->
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 class="text-2xl font-bold text-foreground">课堂互动</h1>
          <p class="text-muted-foreground text-sm mt-1">WebSocket 实时抢答 · 小组/个人模式</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="w-2 h-2 rounded-full" :class="connected ? 'bg-emerald-500' : 'bg-muted-foreground'" />
          <span class="text-xs text-muted-foreground">{{ connected ? '已连接' : '连接中' }}</span>
          <select
            v-model="selectedClass"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
          >
            <option v-for="c in teachingClasses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>

      <!-- 抢答控制 -->
      <div class="bg-white rounded-2xl border border-border p-6">
        <div class="flex items-center gap-3 mb-5">
          <h3 class="font-semibold text-foreground">抢答控制台</h3>
          <span class="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{{ currentClass.name }}</span>
        </div>

        <!-- 模式选择 -->
        <div class="flex gap-3 mb-5">
          <button
            v-for="m in grabModes"
            :key="m.key"
            type="button"
            :disabled="grabActive"
            class="flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-medium transition-colors border"
            :class="grabMode === m.key ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground hover:bg-muted/50 disabled:opacity-50'"
            @click="selectGrabMode(m.key)"
          >
            <component :is="m.icon" :size="16" />{{ m.label }}
          </button>
        </div>

        <!-- 抢答状态区 -->
        <div class="flex flex-col items-center gap-4 py-6">
          <button
            v-if="!grabActive && !grabWinner"
            type="button"
            class="w-40 h-40 rounded-full bg-primary text-primary-foreground flex flex-col items-center justify-center hover:opacity-90 transition-opacity active:scale-95"
            @click="startGrab"
          >
            <Zap :size="42" />
            <span class="font-bold text-lg mt-2">开始抢答</span>
            <span class="text-xs opacity-70 mt-1">{{ grabMode === 'group' ? '小组' : '个人' }}</span>
          </button>
          <div v-if="grabActive" class="flex flex-col items-center gap-4">
            <div class="w-40 h-40 rounded-full bg-amber-400 text-white flex flex-col items-center justify-center animate-pulse">
              <Zap :size="42" />
              <span class="font-bold text-lg mt-2">抢答中...</span>
            </div>
            <button
              type="button"
              class="h-9 px-6 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors"
              @click="stopGrab"
            >
              结束抢答
            </button>
          </div>
          <div v-if="!grabActive && grabWinner" class="flex flex-col items-center gap-4">
            <div class="w-48 h-48 rounded-full bg-emerald-500 text-white flex flex-col items-center justify-center shadow-lg">
              <span class="text-xs opacity-80">抢答成功</span>
              <span class="font-bold text-2xl mt-1 text-center px-4 break-all">{{ grabWinner }}</span>
              <span class="text-xs opacity-80 mt-1">{{ grabMode === 'group' ? '小组' : '个人' }}模式</span>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="h-9 px-5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                @click="openScoreDialogFromWinner('add')"
              >
                加分
              </button>
              <button
                type="button"
                class="h-9 px-5 bg-red-500 text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                @click="openScoreDialogFromWinner('sub')"
              >
                减分
              </button>
              <button
                type="button"
                class="h-9 px-5 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors"
                @click="skipScore"
              >
                不操作
              </button>
            </div>
          </div>
        </div>

        <!-- 其他互动 -->
        <div class="grid grid-cols-2 gap-3 mt-2 pt-4 border-t border-border">
          <button
            v-for="a in otherActions"
            :key="a.key"
            type="button"
            class="flex items-center gap-3 p-4 rounded-xl border border-border hover:bg-muted/30 transition-colors text-left"
            @click="triggerOther(a.key)"
          >
            <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" :class="a.color"><component :is="a.icon" :size="18" /></div>
            <span class="text-sm font-medium text-foreground">{{ a.key }}</span>
          </button>
        </div>
      </div>

      <!-- 排行榜 + 历史 -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center gap-2 px-5 py-4 border-b border-border">
            <Trophy :size="18" class="text-amber-500" />
            <h3 class="font-semibold text-foreground">实时积分排行榜</h3>
          </div>
          <div class="divide-y divide-border">
            <div
              v-for="r in rankingData"
              :key="r.rank"
              class="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors"
            >
              <div
                class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                :class="rankClass(r.rank)"
              >{{ r.rank }}</div>
              <div class="flex-1 font-medium text-foreground">{{ r.group }}</div>
              <div class="text-lg font-bold text-foreground">{{ r.score }}</div>
              <div class="text-sm font-medium w-10 text-right" :class="deltaClass(r.delta)">{{ r.delta }}</div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="flex items-center gap-2 px-5 py-4 border-b border-border">
            <History :size="18" class="text-muted-foreground" />
            <h3 class="font-semibold text-foreground">互动历史记录</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full min-w-[420px]">
              <thead class="bg-muted/50">
                <tr>
                  <th
                    v-for="h in ['类型', '小组/学生', '分值', '时间']"
                    :key="h"
                    class="text-left px-4 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap"
                  >{{ h }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr v-for="ci in history.slice(0, 8)" :key="ci.id" class="hover:bg-muted/30 transition-colors">
                  <td class="px-4 h-12 whitespace-nowrap">
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="typeClass(ci.type)">{{ ci.type }}</span>
                  </td>
                  <td class="px-4 h-12 text-sm text-foreground whitespace-nowrap">{{ ci.group + (ci.student !== '-' ? ' · ' + ci.student : '') }}</td>
                  <td class="px-4 h-12 text-sm font-semibold whitespace-nowrap" :class="Number(ci.score) < 0 ? 'text-red-500' : 'text-emerald-600'">{{ Number(ci.score) > 0 ? '+' : '' }}{{ ci.score }}</td>
                  <td class="px-4 h-12 text-xs text-muted-foreground whitespace-nowrap">{{ formatTime(ci.time) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- 打分 Dialog -->
    <div v-if="scoreDialog.visible" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="hideScoreDialog" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-sm p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-foreground">抢答打分</h3>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="hideScoreDialog"><X :size="20" /></button>
        </div>
        <div class="text-center py-2">
          <div class="text-sm text-muted-foreground mb-1">{{ scoreDialog.mode === 'group' ? '获胜小组' : '获胜学生' }}</div>
          <div class="text-2xl font-bold text-foreground">{{ scoreDialog.target }}</div>
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-2">{{ scoreDialog.action === 'sub' ? '扣分值' : '加分值' }}</label>
          <div class="flex gap-2 mb-3">
            <button
              v-for="v in [5, 10, 15, 20]"
              :key="v"
              type="button"
              class="flex-1 h-10 rounded-xl text-sm font-semibold transition-colors border"
              :class="scoreValue === v ? (scoreDialog.action === 'sub' ? 'bg-red-500 text-white border-red-500' : 'bg-primary text-primary-foreground border-primary') : 'border-border text-foreground hover:bg-muted/50'"
              @click="scoreValue = v"
            >
              {{ scoreDialog.action === 'sub' ? '-' : '+' }}{{ v }}
            </button>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm text-muted-foreground shrink-0">自定义</span>
            <input
              v-model.number="scoreValue"
              type="number"
              min="1"
              max="100"
              class="flex-1 h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary"
            />
            <span class="text-sm text-muted-foreground shrink-0">分</span>
          </div>
        </div>
        <button
          type="button"
          :disabled="!scoreValue"
          class="w-full h-11 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-40"
          :class="scoreDialog.action === 'sub' ? 'bg-red-500 hover:opacity-90' : 'bg-primary hover:opacity-90'"
          @click="confirmScore"
        >
          确认{{ scoreDialog.action === 'sub' ? '扣分' : '加分' }} {{ scoreDialog.action === 'sub' ? '-' : '+' }}{{ Math.abs(Number(scoreValue) || 0) }}
        </button>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import { classInteractions, rankingData, groups, students, teachingClasses, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { Zap, Mic, Volume2, Trophy, History, X, Users, User } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import { useRealtime } from '@/composables/useRealtime';

const selectedClass = ref(teachingClasses[0]?.id || '');
const grabMode = ref('group');
const grabActive = ref(false);
const grabWinner = ref(null);
const grabSessionId = ref(null);
const scoreDialog = ref({ visible: false, target: '', mode: 'group', action: 'add' });
const scoreValue = ref(10);

const currentClass = computed(() => teachingClasses.find((c) => c.id === selectedClass.value) ?? teachingClasses[0] ?? null);
const courseId = computed(() => currentClass.value?.courseId || '');
const courseGroups = computed(() => groups.filter((g) => g.courseId === courseId.value));
const courseStudents = computed(() => students.filter((s) => courseGroups.value.some((g) => (g.members || []).includes(s.name))));
const history = computed(() => classInteractions.filter((r) => !r.courseId || r.courseId === courseId.value));

const handleMessage = (msg) => {
  if (msg.type !== 'grab_winner') return;
  // 只处理当前教学班的抢答结果
  if (msg.courseId && msg.courseId !== courseId.value) return;
  const mode = msg.mode || grabMode.value;
  grabWinner.value = msg.winner;
  grabActive.value = false;
  grabSessionId.value = msg.sessionId || grabSessionId.value;
  toast.success(`${mode === 'group' ? '小组' : '个人'}「${msg.winner}」抢答成功！`, {
    description: '可选择加分 / 减分 / 不操作',
  });
};

const { connected } = useRealtime({ role: 'teacher', onMessage: handleMessage });

const grabModes = [
  { key: 'group', icon: Users, label: '小组模式' },
  { key: 'personal', icon: User, label: '个人模式' },
];

const otherActions = [
  { key: '随机抽答', icon: Mic, color: 'bg-violet-50 text-violet-700' },
  { key: '课堂广播', icon: Volume2, color: 'bg-emerald-50 text-emerald-700' },
];

const selectGrabMode = (key) => {
  if (!grabActive.value) grabMode.value = key;
};

const startGrab = async () => {
  const courseId = currentClass.value?.courseId;
  if (!courseId) {
    toast.error('当前教学班未关联课程');
    return;
  }
  try {
    const res = await http.post('/interactions/grab/start', {
      courseId,
      mode: grabMode.value,
      question: '课堂抢答',
    });
    grabSessionId.value = res?.data?.id ?? null;
    grabActive.value = true;
    grabWinner.value = null;
    toast.success('抢答已开始', { description: `模式：${grabMode.value === 'group' ? '小组' : '个人'} | ${currentClass.value.name}` });
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

const stopGrab = async () => {
  try {
    if (grabSessionId.value) {
      await http.post(`/interactions/grab/${grabSessionId.value}/end`);
    }
    grabActive.value = false;
    grabSessionId.value = null;
    await refreshAppData();
    toast.info('已结束抢答');
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

const openScoreDialogFromWinner = (action = 'add') => {
  const target = grabWinner.value;
  if (!target) return;
  grabWinner.value = null;
  scoreValue.value = 10;
  scoreDialog.value = { visible: true, target, mode: grabMode.value, action };
};

const skipScore = () => {
  grabWinner.value = null;
  toast.info('本轮未计分');
};

const hideScoreDialog = () => {
  scoreDialog.value = { ...scoreDialog.value, visible: false };
};

const confirmScore = async () => {
  const courseId = currentClass.value?.courseId;
  if (!courseId) {
    toast.error('当前教学班未关联课程');
    return;
  }
  const target = scoreDialog.value.target;
  const mode = scoreDialog.value.mode || grabMode.value;
  const action = scoreDialog.value.action || 'add';
  const value = Math.abs(Number(scoreValue.value) || 0);
  if (!value) {
    toast.error('请输入有效分值');
    return;
  }
  const signed = action === 'sub' ? -value : value;
  const group = mode === 'group'
    ? courseGroups.value.find((g) => g.name === target)
    : courseGroups.value.find((g) => (g.members || []).includes(target));
  try {
    await http.post('/interactions', {
      courseId,
      type: '抢答',
      groupName: group?.name || (mode === 'group' ? target : ''),
      student: mode === 'personal' ? target : (group?.leader || target),
      result: action === 'sub' ? '抢答扣分' : '抢答加分',
      score: signed,
    });
    await refreshAppData();
    toast.success(`已给「${target}」${action === 'sub' ? '扣' : '加'} ${value} 分`);
    scoreDialog.value = { visible: false, target: '', mode: 'group', action: 'add' };
    scoreValue.value = 10;
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

const triggerOther = (key) => {
  toast.success(`已发起${key}`, { description: `课程：${currentClass.value.courseName}` });
};

const rankClass = (rank) =>
  rank === 1 ? 'bg-amber-400 text-white' : rank === 2 ? 'bg-slate-300 text-white' : rank === 3 ? 'bg-amber-600 text-white' : 'bg-muted text-muted-foreground';

const deltaClass = (delta) =>
  delta.startsWith('+') && delta !== '+0' ? 'text-emerald-600' : delta === '+0' ? 'text-muted-foreground' : 'text-red-500';

const typeClass = (type) =>
  type === '随机抽答' ? 'bg-violet-50 text-violet-700' : type === '抢答' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700';

const formatTime = (t) => (typeof t === 'string' ? t.split(' ')[1] ?? t : '');
</script>
