<template>
  <StudentLayout title="课堂互动">
    <div class="px-4 py-4 space-y-5">
      <!-- 连接状态 + 说明 -->
      <div class="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border border-border">
        <div
          class="w-2 h-2 rounded-full shrink-0"
          :class="connected ? 'bg-emerald-500' : 'bg-muted-foreground'"
        />
        <span class="text-xs text-muted-foreground">{{ connected ? '已连接课堂，等待老师发起互动' : '连接中...' }}</span>
      </div>

      <!-- 当前抢答信息 -->
      <div
        v-if="activeGrab && !grabbed && !grabEnded"
        class="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1"
      >
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">抢答中</span>
          <Users v-if="activeGrab.mode === 'group'" :size="15" class="text-amber-700" />
          <User v-else :size="15" class="text-amber-700" />
          <span class="text-xs text-amber-700">{{ activeGrab.mode === 'group' ? '小组模式' : '个人模式' }}</span>
        </div>
        <div class="text-sm font-semibold text-amber-900">课程：{{ activeGrab.course }}</div>
        <div class="text-xs text-amber-700">发起人：{{ activeGrab.teacher }}</div>
        <div class="text-xs text-amber-700">题目：{{ activeGrab.question }}</div>
      </div>

      <div v-if="grabEnded" class="bg-muted rounded-2xl p-3 text-center text-sm text-muted-foreground">
        本轮抢答已结束
        <button type="button" class="ml-2 text-primary text-xs hover:underline" @click="reset">重置</button>
      </div>

      <!-- 抢答大按钮 -->
      <div class="flex flex-col items-center gap-4 py-4">
        <div
          v-if="!activeGrab && !grabbed && !grabEnded"
          class="w-44 h-44 rounded-full bg-muted border border-border flex flex-col items-center justify-center text-muted-foreground"
        >
          <Zap :size="40" class="opacity-30" />
          <span class="text-sm font-medium mt-2 opacity-50">等待抢答</span>
          <span class="text-xs opacity-40 mt-1">老师发起后自动激活</span>
        </div>

        <button
          v-if="activeGrab && !grabbed && !grabEnded"
          type="button"
          class="w-44 h-44 rounded-full bg-amber-400 text-white flex flex-col items-center justify-center shadow-xl animate-bounce active:scale-90 transition-transform"
          @click="handleGrab"
        >
          <Zap :size="52" />
          <span class="font-bold text-xl mt-2">点击抢答！</span>
        </button>

        <div
          v-if="grabbed"
          class="w-44 h-44 rounded-full bg-emerald-500 text-white flex flex-col items-center justify-center shadow-lg"
        >
          <span class="text-5xl">🎉</span>
          <span class="font-bold text-xl mt-1">已抢到！</span>
          <button type="button" class="text-xs text-white/70 mt-2 hover:text-white underline" @click="reset">重置</button>
        </div>
      </div>

      <!-- 积分排行榜 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-border">
          <div class="flex items-center gap-2">
            <Trophy :size="16" class="text-amber-500" />
            <h3 class="font-semibold text-foreground text-sm">积分排行榜</h3>
          </div>
          <select v-model="selectedCourseId" class="h-8 px-2 rounded-lg border border-border text-xs bg-background outline-none focus:border-primary cursor-pointer max-w-[55%]">
            <option v-for="c in studentCourses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="divide-y divide-border">
          <div
            v-for="r in ranking"
            :key="r.group"
            class="flex items-center gap-3 px-4 py-3"
            :class="r.group === myGroupName ? 'bg-primary/5' : ''"
          >
            <div
              class="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
              :class="r.rank === 1 ? 'bg-amber-400 text-white' : r.rank === 2 ? 'bg-slate-300 text-white' : r.rank === 3 ? 'bg-amber-600 text-white' : 'bg-muted text-muted-foreground'"
            >{{ r.rank }}</div>
            <div class="flex-1 text-sm font-medium text-foreground">
              {{ r.group }}
              <span v-if="r.group === myGroupName" class="text-xs text-primary ml-1">(我的)</span>
            </div>
            <span class="font-bold text-foreground">{{ r.score }}</span>
            <span
              class="text-xs font-medium w-10 text-right"
              :class="r.delta.startsWith('+') && r.delta !== '+0' ? 'text-emerald-600' : r.delta === '+0' ? 'text-muted-foreground' : 'text-red-500'"
            >{{ r.delta }}</span>
          </div>
          <div v-if="!ranking.length" class="px-4 py-6 text-center text-sm text-muted-foreground">本课程暂无积分记录</div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import { rankingData, refreshAppData, studentCourses, courseGroups } from '@/data/appData';
import http from '@/services/http';
import { Zap, Trophy, Users, User } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import { useRealtime } from '@/composables/useRealtime';
import { authState } from '@/services/auth';

const myId = authState.user?.id;
const selectedCourseId = ref(studentCourses[0]?.id || '');
const ranking = computed(() => rankingData.filter((r) => r.courseId === selectedCourseId.value));
const myGroupName = computed(() => courseGroups[selectedCourseId.value]?.name || '');

const activeGrab = ref(null);
const grabbed = ref(false);
const grabEnded = ref(false);

/** 只有被教师选中教学班的学生才会收到抢答 */
const isTargeted = (msg) => {
  if (!Array.isArray(msg.targetUserIds) || !msg.targetUserIds.length) return true;
  return msg.targetUserIds.includes(myId);
};

const { connected } = useRealtime({
  role: 'student',
  onMessage: (msg) => {
    if (msg.type === 'grab_start') {
      if (!isTargeted(msg)) return;
      activeGrab.value = {
        id: msg.session?.id || msg.sessionId || '',
        course: msg.courseName || msg.session?.courseName || '',
        teacher: msg.teacher,
        mode: msg.mode,
        question: msg.question,
      };
      grabbed.value = false;
      grabEnded.value = false;
      toast.info(`${msg.teacher} 在「${activeGrab.value.course || '课堂'}」发起了抢答！`, {
        description: '抢答开始，点击按钮抢答',
      });
    } else if (msg.type === 'grab_end') {
      if (!isTargeted(msg)) return;
      if (!grabbed.value) {
        grabEnded.value = true;
        activeGrab.value = null;
      }
    }
  },
});

const handleGrab = async () => {
  if (!activeGrab.value || grabbed.value || grabEnded.value) return;
  try {
    let sessionId = activeGrab.value.id;
    if (!sessionId) {
      const res = await http.get('/interactions/grab/history');
      const list = Array.isArray(res?.data) ? res.data : [];
      sessionId = list.find((s) => s.status === '进行中')?.id || '';
    }
    if (!sessionId) {
      toast.error('当前没有进行中的抢答会话');
      return;
    }
    const res = await http.post(`/interactions/grab/${sessionId}/answer`);
    if (res?.data?.success === false) {
      toast.error(res?.message || '手慢了，已有同学抢到');
      return;
    }
    grabbed.value = true;
    toast.success('抢答成功', { description: '你已抢到本题，等待老师评分' });
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

const reset = () => {
  activeGrab.value = null;
  grabbed.value = false;
  grabEnded.value = false;
};
</script>
