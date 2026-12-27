<template>
  <StudentLayout v-if="!task">
    <div class="px-4 py-4 flex flex-col items-center justify-center gap-4 min-h-[50vh]">
      <AlertCircle :size="40" class="text-muted-foreground/50" />
      <p class="text-muted-foreground">任务不存在</p>
      <button
        type="button"
        class="flex items-center gap-2 h-9 px-4 border border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
        @click="router.back()"
      >
        <ArrowLeft :size="15" />返回
      </button>
    </div>
  </StudentLayout>

  <StudentLayout v-else :title="`提交 · ${task.name}`">
    <div class="px-4 py-4 space-y-4">
      <!-- 返回 + 标题 -->
      <button
        type="button"
        class="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
        @click="router.push(`/student/tasks/${taskId}`)"
      >
        <ArrowLeft :size="16" />返回任务详情
      </button>

      <div class="bg-white rounded-2xl border border-border p-4">
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div class="min-w-0">
            <h1 class="text-lg font-bold text-foreground">{{ task.name }}</h1>
            <div class="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
              <span class="flex items-center gap-1"><BookOpen :size="11" />{{ task.course }}</span>
              <span>·</span>
              <span>{{ task.type }}</span>
              <span>·</span>
              <span class="flex items-center gap-1"><Clock :size="11" />截止 {{ task.deadline }}</span>
            </div>
          </div>
          <span class="text-xs px-2.5 py-1 rounded-full font-medium" :class="kind === 'code' ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-blue-700'">
            {{ kind === 'code' ? '程序类任务' : '文档/附件类任务' }}
          </span>
        </div>
      </div>

      <!-- 提交范围：小组任务才需要区分「小组整体 / 我的子任务」 -->
      <div v-if="isGroupTask" class="bg-white rounded-2xl border border-border p-4 space-y-3">
        <div class="text-sm font-semibold text-foreground">提交范围</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            class="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors"
            :class="scope === 'group' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'"
            @click="selectScope('group')"
          >
            <Users :size="14" class="shrink-0" :class="scope === 'group' ? 'text-primary' : 'text-muted-foreground'" />
            <div class="min-w-0">
              <div class="text-sm font-medium text-foreground">小组整体成果</div>
              <div class="text-xs text-muted-foreground">合并文档/讨论结果，任一成员可提交</div>
            </div>
          </button>
          <button
            type="button"
            class="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-colors"
            :class="scope === 'subtask' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'"
            :disabled="mySubTasks.length === 0"
            @click="selectScope('subtask')"
          >
            <CheckSquare :size="14" class="shrink-0" :class="scope === 'subtask' ? 'text-primary' : 'text-muted-foreground'" />
            <div class="min-w-0">
              <div class="text-sm font-medium text-foreground">我的子任务</div>
              <div class="text-xs text-muted-foreground">
                {{ mySubTasks.length > 0 ? `已认领 ${mySubTasks.length} 个` : '暂无可提交的子任务' }}
              </div>
            </div>
          </button>
        </div>
        <div v-if="scope === 'subtask'">
          <label class="block text-xs font-medium text-muted-foreground mb-1.5">选择子任务</label>
          <select v-model="selectedSubtaskId" class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary">
            <option v-for="st in mySubTasks" :key="st.id" :value="st.id">{{ st.name }}（{{ st.status }}）</option>
          </select>
        </div>
      </div>

      <!-- 已提交：只看提交结果 / 预览，不展示编辑表单 -->
      <SubmitResult
        v-if="!editing && currentSubmission"
        :submission="currentSubmission"
        :kind="kind"
        :language="language"
        @resubmit="startResubmit"
      />

      <!-- 未提交 / 点击重新提交：展示对应类型的编辑表单 -->
      <template v-else>
        <div v-if="isGroupTask" class="text-xs text-muted-foreground flex items-center gap-1">
          <AlertCircle :size="12" />
          当前提交范围：<span class="font-medium text-foreground">{{ scopeLabel }}</span>
        </div>
        <SubmitEditor
          v-model:content="content"
          v-model:language="language"
          v-model:files="files"
          :kind="kind"
        />
        <button
          type="button"
          class="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          :disabled="submitting"
          @click="handleSubmit"
        >
          {{ submitting ? '提交中...' : '确认提交' }}
        </button>
      </template>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import SubmitEditor from '@/components/submit/SubmitEditor.vue';
import SubmitResult from '@/components/submit/SubmitResult.vue';
import {
  studentTasks, confirmedSubTasks, groups, submissions, CURRENT_USER, refreshTasks,
} from '@/data/appData';
import http from '@/services/http';
import { isCodeTask } from '@/utils/codeHighlight';
import {
  ArrowLeft, AlertCircle, Users, CheckSquare, Clock, BookOpen,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const route = useRoute();
const router = useRouter();
const taskId = route.params.taskId;
const task = computed(() => studentTasks.find((t) => t.id === taskId));
const isGroupTask = computed(() => task.value?.assignee !== '个人');
const kind = computed(() => (isCodeTask(task.value) ? 'code' : 'text'));

const taskGroup = computed(() => groups.find(
  (g) => g.courseId === task.value?.courseId && (g.isMember || (g.members || []).includes(CURRENT_USER)),
) || null);
const taskGroupId = computed(() => taskGroup.value?.id || '');

const allSubs = computed(() => confirmedSubTasks[`${taskId}--${taskGroupId.value}`] ?? []);
const mySubTasks = computed(() => allSubs.value.filter((st) => st.assignee === CURRENT_USER));

// ── 表单状态 ─────────────────────────────────────────
const scope = ref(isGroupTask.value ? 'group' : 'personal');
const selectedSubtaskId = ref('');
const language = ref('python');
const content = ref('');
const files = ref([]);
const submitting = ref(false);
const editing = ref(true);

// 初始化范围
watch(task, (t) => {
  if (!t) return;
  if (!isGroupTask.value || route.query.scope === 'personal') {
    scope.value = 'personal';
  } else if (route.query.subtask) {
    scope.value = 'subtask';
    selectedSubtaskId.value = String(route.query.subtask);
  } else if (route.query.scope === 'group') {
    scope.value = 'group';
  } else if (mySubTasks.value.length > 0) {
    scope.value = 'subtask';
    selectedSubtaskId.value = mySubTasks.value[0].id;
  }
  if (!selectedSubtaskId.value && mySubTasks.value[0]) selectedSubtaskId.value = mySubTasks.value[0].id;
}, { immediate: true });

const scopeLabel = computed(() => {
  if (scope.value === 'personal') return '个人作业';
  if (scope.value === 'group') return '小组整体成果';
  const st = mySubTasks.value.find((s) => s.id === selectedSubtaskId.value);
  return st ? `子任务：${st.name}` : '请选择子任务';
});

const mySubmissions = computed(() => submissions.filter(
  (s) => s.taskId === taskId && s.student === CURRENT_USER,
));

/** 当前提交范围下最新的一次提交 */
const currentSubmission = computed(() => {
  const list = [...mySubmissions.value];
  if (scope.value === 'personal') {
    return list.filter((s) => !s.groupId && !s.subtaskId).sort(byTimeDesc)[0] || null;
  }
  if (scope.value === 'group') {
    return list.filter((s) => !s.subtaskId && s.groupId === taskGroupId.value).sort(byTimeDesc)[0] || null;
  }
  return list.filter((s) => s.subtaskId === selectedSubtaskId.value).sort(byTimeDesc)[0] || null;
});

function byTimeDesc(a, b) {
  return String(b.time || '').localeCompare(String(a.time || ''));
}

// 切换范围 / 数据刷新后：有提交则展示结果，无提交则展示表单
watch(
  [scope, selectedSubtaskId, currentSubmission],
  () => { editing.value = !currentSubmission.value; },
  { immediate: true },
);

function selectScope(next) {
  scope.value = next;
}

function startResubmit() {
  content.value = currentSubmission.value?.content || '';
  files.value = [];
  editing.value = true;
}

async function handleSubmit() {
  if (!content.value.trim() && files.value.length === 0) {
    toast.error('请填写内容或上传附件');
    return;
  }
  if (scope.value === 'subtask' && !selectedSubtaskId.value) {
    toast.error('请选择要提交的子任务');
    return;
  }
  submitting.value = true;
  try {
    const fd = new FormData();
    const text = content.value.trim();
    fd.append('content', text || `已上传附件：${files.value.map((f) => f.name).join('、')}`);
    if (scope.value !== 'personal' && taskGroupId.value) fd.append('groupId', taskGroupId.value);
    if (scope.value === 'subtask') fd.append('subtaskId', selectedSubtaskId.value);
    files.value.forEach((f) => fd.append('files', f));
    await http.post(`/tasks/${taskId}/submissions`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    await refreshTasks();
    toast.success('提交成功，等待教师批阅');
    content.value = '';
    files.value = [];
    editing.value = false;
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '提交失败');
  } finally {
    submitting.value = false;
  }
}
</script>
