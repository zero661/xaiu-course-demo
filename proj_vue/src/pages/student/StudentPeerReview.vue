<template>
  <StudentLayout title="互评">
    <div v-if="submitted" class="px-4 py-10 flex flex-col items-center">
      <div class="text-5xl mb-4">✅</div>
      <h2 class="text-lg font-bold text-foreground mb-2">互评已完成</h2>
      <p class="text-muted-foreground text-sm text-center">你的评价已匿名提交，感谢参与！</p>
    </div>

    <div v-else class="px-4 py-4 space-y-4">
      <select
        v-model="selectedCourseId"
        class="w-full h-10 px-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary cursor-pointer"
      >
        <option v-for="c in studentCourses" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>

      <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-sm text-amber-700">
        💬 请对当前课程小组成员进行匿名评分，评分结果将计入最终成绩
      </div>

      <div
        v-for="m in members"
        :key="m.id"
        class="bg-white rounded-2xl border border-border p-4 space-y-4"
      >
        <!-- 成员信息 -->
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
            {{ m.name[0] }}
          </div>
          <div>
            <div class="font-semibold text-foreground">{{ m.name }}</div>
            <div class="text-xs text-muted-foreground">{{ m.role }}</div>
          </div>
        </div>
        <!-- 滑块评分 -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm text-muted-foreground">评分</span>
            <span class="text-lg font-bold text-foreground">{{ reviews[m.name].score }} 分</span>
          </div>
          <input
            v-model.number="reviews[m.name].score"
            type="range"
            min="0"
            max="100"
            class="w-full accent-[hsl(215,33%,17%)]"
          />
          <div class="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>
        <!-- 评语 -->
        <div>
          <label class="text-sm text-muted-foreground mb-1.5 block">评语（选填）</label>
          <textarea
            v-model="reviews[m.name].comment"
            placeholder="请输入对该同学的评语..."
            rows="2"
            class="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-none"
          />
        </div>
      </div>

      <button
        type="button"
        class="w-full h-12 bg-primary text-primary-foreground rounded-2xl font-semibold text-base hover:opacity-90 transition-opacity"
        @click="handleSubmit"
      >
        提交互评
      </button>
    </div>
  </StudentLayout>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import {
  peerReviewSessions, groups, studentCourses, courseGroups, CURRENT_USER, refreshAppData,
} from '@/data/appData';
import http from '@/services/http';
import { toast } from 'vue-sonner';

const selectedCourseId = ref(studentCourses[0]?.id || '');
const myGroup = computed(() =>
  groups.find((g) => g.courseId === selectedCourseId.value && (g.members || []).includes(CURRENT_USER)) || null
);
const members = computed(() => courseGroups[selectedCourseId.value]?.members || []);

const reviews = reactive({});
watch(members, (list) => {
  for (const m of list) {
    if (!reviews[m.name]) reviews[m.name] = { score: 80, comment: '' };
  }
}, { immediate: true });
const submitted = ref(false);

const handleSubmit = async () => {
  if (!members.value.length) {
    toast.error('暂无可互评的组员');
    return;
  }
  const session = peerReviewSessions.find((s) => s.status === '进行中' && (!myGroup.value || s.courseId === myGroup.value.courseId))
    || peerReviewSessions.find((s) => s.status === '进行中');
  if (!session) {
    toast.error('当前没有进行中的互评活动');
    return;
  }
  try {
    for (const m of members.value) {
      const review = reviews[m.name];
      await http.post('/peer-reviews/submit', {
        sessionId: session.id,
        toStudent: m.name,
        score: Number(review.score),
        comment: review.comment || '',
        groupId: myGroup.value?.id || null,
      });
    }
    await refreshAppData();
    submitted.value = true;
    toast.success('互评已提交！', { description: '感谢你对小组成员的评价' });
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};
</script>
