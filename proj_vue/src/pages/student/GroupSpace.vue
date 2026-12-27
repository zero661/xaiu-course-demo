<template>
  <StudentLayout>
    <div class="space-y-4">
      <!-- ── 标题 + 课程切换 ── -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold text-foreground">小组空间</h1>
          <p class="text-muted-foreground text-sm mt-0.5">以任务为核心查看子任务、创建与统计</p>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span v-if="groupData" class="h-8 px-3 inline-flex items-center text-xs rounded-xl border border-border text-muted-foreground">
            我的角色：{{ role }}
          </span>
          <select v-model="selectedCourse" class="h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer">
            <option v-for="c in studentCourses" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>

      <!-- ── 小组信息 ── -->
      <div v-if="groupData" class="bg-white rounded-2xl border border-border p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
          {{ groupData.groupName[0] }}
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-foreground">{{ groupData.groupName }}</div>
          <div class="flex items-center gap-1 mt-0.5">
            <Users :size="12" class="text-muted-foreground" />
            <span class="text-xs text-muted-foreground">{{ groupData.members.map((m) => m.name).join('、') }}</span>
          </div>
        </div>
      </div>

      <!-- ── 教师任务列表（核心入口）── -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="px-4 py-3 border-b border-border font-semibold text-foreground text-sm flex items-center gap-2">
          <ListTodo :size="15" class="text-primary" />
          教师发布的任务
        </div>
        <div class="divide-y divide-border">
          <button
            v-for="t in teacherTasks"
            :key="t.id"
            type="button"
            class="w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors"
            :class="t.id === selectedTaskId ? 'bg-primary/5 border-l-2 border-primary' : 'hover:bg-muted/30'"
            @click="selectTask(t.id)"
          >
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-foreground">{{ t.name }}</div>
              <div class="flex items-center gap-3 mt-0.5">
                <span class="text-xs text-muted-foreground">截止 {{ t.deadline }}</span>
                <span v-if="t.peerReview" class="text-xs text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">互评</span>
                <span class="text-xs text-muted-foreground">子任务 {{ doneForTask(t.id) }}/{{ subsForTask(t.id).length }}</span>
              </div>
            </div>
            <span class="text-xs px-2 py-0.5 rounded-full font-medium shrink-0" :class="taskStatusClass(t.status)">{{ t.status }}</span>
            <ChevronRight :size="14" class="text-muted-foreground shrink-0" />
          </button>
        </div>
      </div>

      <!-- ── 当前任务详情区 ── -->
      <div v-if="selectedTask" class="bg-white rounded-2xl border border-border overflow-hidden">
        <!-- 标题 + 操作栏 -->
        <div class="px-4 py-3.5 border-b border-border flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div class="font-bold text-foreground text-base">{{ selectedTask.name }}</div>
            <div class="text-xs text-muted-foreground mt-0.5">截止：{{ selectedTask.deadline }} · 类型：{{ selectedTask.type }}</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              class="h-8 px-3 text-xs rounded-xl border transition-colors"
              :class="viewMode === 'tasks' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted/50'"
              @click="viewMode = 'tasks'"
            >
              <CheckSquare :size="13" class="inline mr-1" />子任务
            </button>
            <button
              v-if="role === '组长'"
              type="button"
              class="h-8 px-3 text-xs rounded-xl border transition-colors"
              :class="viewMode === 'create' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted/50'"
              @click="viewMode = 'create'"
            >
              <Plus :size="13" class="inline mr-1" />创建
            </button>
            <button
              type="button"
              class="h-8 px-3 text-xs rounded-xl border transition-colors"
              :class="viewMode === 'stats' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted/50'"
              @click="viewMode = 'stats'"
            >
              <BarChart2 :size="13" class="inline mr-1" />统计
            </button>
          </div>
        </div>

        <!-- ── 子任务列表 ── -->
        <div v-if="viewMode === 'tasks'" class="divide-y divide-border">
          <div v-if="taskSubTasks.length === 0" class="py-8 text-center text-sm text-muted-foreground">
            暂无子任务，{{ role === '组长' ? '点击「创建」添加子任务或导入参考子任务' : '等待组长创建子任务' }}
          </div>
          <div v-for="st in taskSubTasks" :key="st.id" class="px-4 py-3.5">
            <div class="flex items-center gap-3 flex-wrap">
              <div class="w-5 h-5 flex items-center justify-center shrink-0" :class="st.status === '已完成' ? 'text-emerald-500' : 'text-amber-500'">
                <CheckCircle2 v-if="st.status === '已完成'" :size="18" />
                <Clock v-else :size="18" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-foreground">{{ st.name }}</div>
                <div class="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="diffClass(st.difficulty)">{{ st.difficulty }}</span>
                  <span class="text-xs text-muted-foreground">截止 {{ st.deadline }}</span>
                  <span v-if="st.assignee" class="text-xs text-muted-foreground">负责人：{{ st.assignee }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="statusClass(st.status)">{{ st.status }}</span>
                <!-- 未指派 → 允许认领 -->
                <button v-if="!st.assignee" type="button" class="h-7 px-2.5 text-xs bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity" @click="handlePickTask(st.id, st.name)">
                  认领
                </button>
                <!-- 自己负责且未完成 → 去独立提交页 -->
                <button v-if="st.assignee === CURRENT_USER && st.status !== '已完成'" type="button" class="h-7 px-2.5 text-xs border border-primary text-primary rounded-xl hover:bg-primary/5 transition-colors" @click="goSubmit(st)">
                  提交
                </button>
              </div>
            </div>
            <!-- 提交记录 -->
            <div v-if="st.submissions.length > 0" class="mt-2 px-3 py-2 bg-muted/30 rounded-xl text-xs text-muted-foreground">
              最新提交：{{ latestSubmission(st).content.slice(0, 40) }}...
              <span class="ml-2 font-medium" :class="latestSubmission(st).status === '已通过' ? 'text-emerald-600' : 'text-amber-600'">
                {{ latestSubmission(st).status }}
              </span>
            </div>
          </div>
        </div>

        <!-- ── 创建子任务 ── -->
        <div v-if="viewMode === 'create' && role === '组长'" class="p-4 space-y-5">
          <!-- 教师参考子任务 -->
          <div>
            <div class="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
              教师参考子任务
              <span class="text-muted-foreground/70 font-normal">（教师为全班设置的参考拆分，可一键导入到本组）</span>
            </div>
            <div v-if="teacherRefSubs.length === 0" class="text-xs text-muted-foreground bg-muted/30 rounded-xl px-3 py-3">
              教师暂未为该任务设置参考子任务
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="rs in teacherRefSubs"
                :key="rs.id"
                class="flex items-center gap-3 px-3 py-2.5 border border-border rounded-xl"
              >
                <ListTodo :size="14" class="text-primary shrink-0" />
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-medium text-foreground truncate">{{ rs.name }}</div>
                  <div class="text-xs text-muted-foreground">
                    难度：{{ rs.difficulty || '中等' }} · 沿用任务截止 {{ selectedTask.deadline }}
                  </div>
                </div>
                <span v-if="importedRefIds.includes(rs.id)" class="text-xs text-emerald-600 shrink-0">已导入</span>
                <button
                  v-else
                  type="button"
                  class="h-7 px-2.5 text-xs border border-primary text-primary rounded-xl hover:bg-primary/5 transition-colors shrink-0"
                  @click="importRefSubtask(rs)"
                >
                  导入
                </button>
              </div>
            </div>
          </div>

          <!-- 自定义创建 -->
          <div>
            <div class="text-xs font-semibold text-muted-foreground mb-3">自定义创建子任务</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs text-muted-foreground mb-1">任务名称 *</label>
                <input v-model="newTaskName" type="text" placeholder="输入子任务名称" :class="inputCls" />
              </div>
              <div>
                <label class="block text-xs text-muted-foreground mb-1">难度</label>
                <select v-model="newTaskDiff" :class="inputCls">
                  <option v-for="d in DIFFICULTIES" :key="d" :value="d">{{ d }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-muted-foreground mb-1">指派成员</label>
                <select v-model="newTaskAssignee" :class="inputCls">
                  <option value="">不指派</option>
                  <option v-for="m in (groupData?.members ?? [])" :key="m.id" :value="m.name">{{ m.name }}（{{ m.role }}）</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-muted-foreground mb-1">截止时间</label>
                <div class="h-10 px-3 flex items-center rounded-xl border border-border bg-muted/30 text-sm text-muted-foreground">
                  {{ selectedTask.deadline }}（继承任务截止时间）
                </div>
              </div>
            </div>
            <div class="flex gap-2 mt-3">
              <button type="button" class="h-9 px-5 bg-primary text-primary-foreground text-sm rounded-xl font-semibold hover:opacity-90 transition-opacity" @click="handleCreateSubTask">
                创建子任务
              </button>
              <button type="button" class="h-9 px-5 border border-border text-muted-foreground text-sm rounded-xl hover:bg-muted/50 transition-colors" @click="viewMode = 'tasks'">
                取消
              </button>
            </div>
          </div>
        </div>

        <!-- ── 单任务统计 ── -->
        <div v-if="viewMode === 'stats'" class="p-4 space-y-4">
          <!-- 完成进度 -->
          <div class="grid grid-cols-3 gap-3">
            <div v-for="c in statCards" :key="c.label" class="bg-muted/30 rounded-xl p-3 text-center border border-border">
              <div class="text-lg font-bold text-foreground">{{ c.value }}</div>
              <div class="text-xs text-muted-foreground mt-0.5">{{ c.label }}</div>
            </div>
          </div>
          <div>
            <div class="flex justify-between mb-1.5 text-xs text-muted-foreground">
              <span>整体进度</span>
              <span class="font-semibold text-foreground">{{ completionPct }}%</span>
            </div>
            <div class="h-3 bg-muted rounded-full overflow-hidden">
              <div class="h-full bg-primary rounded-full transition-all" :style="{ width: completionPct + '%' }"></div>
            </div>
          </div>

          <!-- 成员贡献 -->
          <div v-if="groupData">
            <div class="text-xs font-semibold text-muted-foreground mb-2">成员子任务完成情况</div>
            <div class="space-y-2">
              <div v-for="m in groupData.members" :key="m.id" class="flex items-center gap-3">
                <div class="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ m.name[0] }}</div>
                <div class="flex-1 min-w-0">
                  <div class="flex justify-between mb-1 text-xs">
                    <span class="text-foreground font-medium">{{ m.name }}</span>
                    <span class="text-muted-foreground">{{ memberStat(m).myDone }}/{{ memberStat(m).myTotal }}</span>
                  </div>
                  <div class="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div class="h-full bg-primary rounded-full" :style="{ width: memberStat(m).pct }"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 词云 -->
          <div class="border-t border-border pt-4">
            <div class="text-xs font-semibold text-muted-foreground mb-2">讨论词云</div>
            <div v-if="!wordCloud.length" class="flex items-center justify-center min-h-[100px] text-muted-foreground text-sm">暂无数据</div>
            <div v-else class="flex flex-wrap gap-x-3 gap-y-2 items-center justify-center p-3 min-h-[100px]">
              <span
                v-for="item in cloudItems()"
                :key="item.name"
                :style="item.style"
                :title="'频率: ' + item.value"
                class="cursor-default hover:opacity-100 transition-opacity"
              >{{ item.name }}</span>
            </div>
          </div>

          <!-- 互评 -->
          <div v-if="selectedTask.peerReview" class="border-t border-border pt-4">
            <div class="text-xs font-semibold text-muted-foreground mb-2">互评情况</div>
            <div class="space-y-2">
              <div v-for="(m, i) in peerReviewMembers" :key="m.id" class="flex items-center gap-3 p-3 bg-muted/30 rounded-xl text-xs">
                <div class="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold shrink-0">{{ m.name[0] }}</div>
                <span class="flex-1 text-foreground font-medium">{{ m.name }}</span>
                <span class="font-bold" :class="peerScore(i) >= 85 ? 'text-emerald-600' : 'text-foreground'">{{ peerScore(i) }}分</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!selectedTask" class="bg-white rounded-2xl border border-border p-8 text-center text-muted-foreground text-sm">
        <AlertCircle :size="24" class="mx-auto mb-2 text-muted-foreground/50" />
        该课程暂无发布任务
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import {
  studentCourses, tasks as allTeacherTasks, courseGroups, groupSubTasks, groups, subTasks,
  refreshTasks, refreshGroups,
} from '@/data/appData';
import http from '@/services/http';
import { authState } from '@/services/auth';
import {
  CheckSquare, BarChart2, Plus, ChevronRight,
  Users, AlertCircle, Clock, CheckCircle2, ListTodo,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';

// ─── 难度 ───────────────────────────────────────────────────────────
const DIFFICULTIES = ['简单', '中等', '困难', '专家'];

const DIFF_CLASS = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};
const diffClass = (d) => DIFF_CLASS[d] ?? 'bg-muted text-muted-foreground';

const STATUS_CLASS = {
  已完成: 'bg-emerald-50 text-emerald-700',
  进行中: 'bg-blue-50 text-blue-700',
  待审核: 'bg-amber-50 text-amber-700',
  未开始: 'bg-muted text-muted-foreground',
};
const statusClass = (s) => STATUS_CLASS[s] ?? 'bg-muted text-muted-foreground';

const taskStatusClass = (status) =>
  status === '已完成' ? 'bg-emerald-50 text-emerald-700'
    : status === '进行中' ? 'bg-blue-50 text-blue-700'
      : status === '已逾期' ? 'bg-red-50 text-red-600'
        : 'bg-muted text-muted-foreground';

// ─── 主组件 ──────────────────────────────────────────────────────────
const CURRENT_USER = authState.user?.name || '';
const toastError = (e) => toast.error(e?.response?.data?.message || e?.message || '操作失败');

// 默认选中：优先选当前用户是「组长」的课程，其次是有自己小组的课程，
// 保证组长一进入小组空间就能看到「创建」Tab 与创建子任务面板。
function pickLeaderCourse() {
  const membersOf = (cid) => courseGroups[cid]?.members ?? [];
  const leader = studentCourses.find((c) =>
    membersOf(c.id).some((m) => m.name === CURRENT_USER && m.role === '组长'));
  if (leader) return leader.id;
  const member = studentCourses.find((c) =>
    membersOf(c.id).some((m) => m.name === CURRENT_USER));
  return member?.id || studentCourses[0]?.id || '';
}
const currentCourseIsMine = () =>
  (courseGroups[selectedCourse.value]?.members ?? []).some((m) => m.name === CURRENT_USER);

const selectedCourse = ref(pickLeaderCourse());

const groupData = computed(() => courseGroups[selectedCourse.value]);
const myGroup = computed(() => groups.find((g) => g.courseId === selectedCourse.value && g.isMember) || null);
const groupId = computed(() => myGroup.value?.id || '');
const role = computed(() => {
  const member = (groupData.value?.members ?? []).find((m) => m.name === CURRENT_USER);
  if (member?.role) return member.role;
  if (myGroup.value?.myRole) return myGroup.value.myRole;
  if (myGroup.value?.leader && myGroup.value.leader === CURRENT_USER) return '组长';
  return '组员';
});
const subTasksBase = groupSubTasks[groupId.value] ?? [];
const localSubTasks = ref(subTasksBase);
const syncSubTasks = () => { localSubTasks.value = groupSubTasks[groupId.value] ?? []; };
watch(selectedCourse, syncSubTasks);

// 组件 setup 时数据可能尚未 hydrate 完成（courseGroups 为空），
// 挂载后 / 数据到达后再校正一次默认课程，确保组长默认落在自己的课程上。
onMounted(() => {
  if (!currentCourseIsMine()) selectedCourse.value = pickLeaderCourse();
  syncSubTasks();
});
watch(() => Object.keys(courseGroups).length, () => {
  if (!currentCourseIsMine()) selectedCourse.value = pickLeaderCourse();
  syncSubTasks();
});

// 当前课程下的任务列表
const teacherTasks = computed(() => allTeacherTasks.filter((t) => t.courseId === selectedCourse.value));

// ─── 选中任务 ─────────────────────────────────────────────────────
const selectedTaskId = ref('');
watch(teacherTasks, (list) => {
  if (!list.some((t) => t.id === selectedTaskId.value)) selectedTaskId.value = list[0]?.id ?? '';
}, { immediate: true });
const selectedTask = computed(() => teacherTasks.value.find((t) => t.id === selectedTaskId.value));

const subsForTask = (taskId) => localSubTasks.value.filter((s) => s.refTaskId === taskId);
const doneForTask = (taskId) => subsForTask(taskId).filter((s) => s.status === '已完成').length;

// 该任务下子任务
const taskSubTasks = computed(() => localSubTasks.value.filter((st) => st.refTaskId === selectedTaskId.value));

const focusTask = (taskId) => {
  selectedTaskId.value = taskId;
  viewMode.value = 'tasks';
};

// ─── 提交（独立提交页）─────────────────────────────────────────────
const router = useRouter();

const viewMode = ref('tasks');

const selectTask = (id) => {
  selectedTaskId.value = id;
  viewMode.value = 'tasks';
};

const latestSubmission = (st) => st.submissions[st.submissions.length - 1];

const goSubmit = (st) => {
  router.push({ path: `/student/tasks/${st.refTaskId}/submit`, query: { subtask: st.id } });
};

const handlePickTask = async (taskId, taskName) => {
  try {
    await http.post(`/tasks/subtasks/${taskId}/claim`);
    await refreshTasks();
    syncSubTasks();
    toast.success(`已选取「${taskName}」`);
  } catch (e) {
    toastError(e);
  }
};

// ─── 小组讨论 / 协作提交记录 ────────────────────────────────────
const sendGroupMessage = async (content) => {
  const text = String(content ?? '').trim();
  if (!groupId.value || !text) return;
  try {
    await http.post(`/groups/${groupId.value}/messages`, { content: text });
    await refreshGroups();
    toast.success('消息已发送');
  } catch (e) {
    toastError(e);
  }
};

const createGroupCommit = async (message, type = 'commit') => {
  const text = String(message ?? '').trim();
  if (!groupId.value || !text) return;
  try {
    await http.post(`/groups/${groupId.value}/commits`, { message: text, type });
    await refreshGroups();
    toast.success('协作提交记录已创建');
  } catch (e) {
    toastError(e);
  }
};

// ─── 创建子任务 ─────────────────────────────────────────────────
const newTaskName = ref('');
const newTaskDiff = ref('中等');
const newTaskAssignee = ref('');

// 教师参考子任务：任务下 groupId 为空的子任务（教师为全班设置的参考拆分）
const teacherRefSubs = computed(() => subTasks.filter(
  (s) => s.taskId === selectedTaskId.value && !s.groupId,
));
// 已导入：按名称判断本组是否已存在同名子任务
const importedRefIds = computed(() => teacherRefSubs.value
  .filter((rs) => taskSubTasks.value.some((st) => st.name === rs.name))
  .map((rs) => rs.id));

async function importRefSubtask(rs) {
  if (!selectedTask.value) return;
  try {
    await http.post(`/tasks/${selectedTaskId.value}/subtasks`, {
      groupId: groupId.value || undefined,
      groupName: myGroup.value?.name || '',
      name: rs.name,
      difficulty: rs.difficulty || '中等',
      deadline: selectedTask.value.deadline,
    });
    await refreshTasks();
    syncSubTasks();
    toast.success(`已导入参考子任务「${rs.name}」`);
  } catch (e) {
    toastError(e);
  }
}

const handleCreateSubTask = async () => {
  if (!newTaskName.value.trim()) { toast.error('请填写子任务名称'); return; }
  try {
    await http.post(`/tasks/${selectedTaskId.value}/subtasks`, {
      groupId: groupId.value || undefined,
      groupName: myGroup.value?.name || '',
      name: newTaskName.value.trim(),
      difficulty: newTaskDiff.value,
      assignee: newTaskAssignee.value || undefined,
      // 组长创建子任务统一继承教师设置的整个任务截止时间
      deadline: selectedTask.value?.deadline || '',
    });
    await refreshTasks();
    syncSubTasks();
    toast.success(`子任务「${newTaskName.value}」已创建`);
    newTaskName.value = ''; newTaskDiff.value = '中等'; newTaskAssignee.value = '';
    viewMode.value = 'tasks';
  } catch (e) {
    toastError(e);
  }
};

// ─── 统计数据 ────────────────────────────────────────────────────
const completedCount = computed(() => taskSubTasks.value.filter((t) => t.status === '已完成').length);
const totalCount = computed(() => taskSubTasks.value.length);
const completionPct = computed(() => totalCount.value > 0 ? Math.round(completedCount.value / totalCount.value * 100) : 0);

const statCards = computed(() => [
  { label: '总子任务', value: totalCount.value },
  { label: '已完成', value: completedCount.value },
  { label: '完成率', value: `${completionPct.value}%` },
]);

/** 讨论词云：仅基于真实的小组聊天内容统计高频词 */
const wordCloud = computed(() => {
  const texts = (groupData.value?.messages ?? []).map((m) => m.content || '');
  if (!texts.length) return [];
  const freq = {};
  for (const text of texts) {
    for (const w of text.split(/[\s,，。.!！?？、;；:："'“”()（）]+/)) {
      const word = w.trim();
      if (word.length >= 2) freq[word] = (freq[word] || 0) + 1;
    }
  }
  return Object.entries(freq).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 20);
});

const CLOUD_COLORS = ['hsl(215,33%,17%)', 'hsl(142,71%,35%)', 'hsl(43,96%,46%)', 'hsl(215,60%,50%)', 'hsl(0,72%,51%)'];

const cloudItems = () => {
  if (!wordCloud.length) return [];
  const max = Math.max(...wordCloud.map((d) => d.value));
  const min = Math.min(...wordCloud.map((d) => d.value));
  return [...wordCloud].sort(() => Math.random() - 0.5).map((item, i) => {
    const ratio = max === min ? 0.5 : (item.value - min) / (max - min);
    const fontSize = Math.round(11 + ratio * 14);
    const fontWeight = ratio > 0.6 ? 700 : ratio > 0.3 ? 600 : 400;
    const color = CLOUD_COLORS[i % CLOUD_COLORS.length];
    const opacity = 0.5 + ratio * 0.5;
    return {
      name: item.name,
      value: item.value,
      style: { fontSize: `${fontSize}px`, fontWeight, color, opacity },
    };
  });
};

const memberStat = (m) => {
  const myDone = taskSubTasks.value.filter((t) => t.assignee === m.name && t.status === '已完成').length;
  const myTotal = taskSubTasks.value.filter((t) => t.assignee === m.name).length;
  return {
    myDone,
    myTotal,
    pct: myTotal > 0 ? `${Math.round(myDone / myTotal * 100)}%` : '0%',
  };
};

const peerReviewMembers = computed(() => (groupData.value?.members ?? []).filter((m) => m.name !== CURRENT_USER));
const peerScore = (i) => [88, 75, 92][i % 3];

const inputCls = 'w-full h-9 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary transition-colors';
</script>
