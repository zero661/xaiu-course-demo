<template>
  <StudentLayout :title="course.name">
    <div class="px-4 py-4 space-y-4">
      <!-- 返回 + 标题 -->
      <div class="flex items-center gap-3">
        <button type="button" class="text-muted-foreground hover:text-foreground transition-colors shrink-0" @click="router.push('/student/courses')">
          <ArrowLeft :size="20" />
        </button>
        <div class="min-w-0">
          <h2 class="font-bold text-foreground text-lg truncate">{{ course.name }}</h2>
          <p class="text-xs text-muted-foreground">
            {{ course.teacher }} 老师 · {{ course.classNo || '01' }}班 · {{ course.semester }}
          </p>
        </div>
      </div>

      <!-- Tab 切换 -->
      <div class="flex bg-muted rounded-xl p-1 gap-1">
        <button
          v-for="(t, i) in TABS"
          :key="t"
          type="button"
          class="flex-1 h-9 rounded-lg text-sm font-medium transition-colors"
          :class="tab === i ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'"
          @click="tab = i"
        >
          {{ t }}
        </button>
      </div>

      <!-- ── Tab: 章节资料 ── -->
      <div v-if="tab === 0" class="space-y-3">
        <div class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="px-4 py-3 border-b border-border flex items-center gap-2">
            <BookOpen :size="14" class="text-muted-foreground" />
            <span class="text-sm font-semibold text-foreground">课程章节目录</span>
          </div>
          <div class="p-2 space-y-0.5">
            <div v-for="ch in rootChapters" :key="ch.id">
              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors text-left"
                :class="selectedChapterId === ch.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-foreground'"
                @click="selectChapter(ch.id)"
              >
                <template v-if="getChildren(ch.id).length > 0">
                  <ChevronDown v-if="isExpanded(ch.id)" :size="13" class="shrink-0" />
                  <ChevronRight v-else :size="13" class="shrink-0" />
                </template>
                <span v-else class="w-3.5 shrink-0" />
                <FolderOpen v-if="isExpanded(ch.id)" :size="14" class="shrink-0 text-amber-500" />
                <Folder v-else :size="14" class="shrink-0 text-amber-400" />
                <span class="flex-1 truncate">{{ ch.title }}</span>
                <span class="text-xs text-muted-foreground shrink-0">{{ getResources(ch.id).length }}</span>
              </button>
              <template v-if="isExpanded(ch.id)">
                <button
                  v-for="sub in getChildren(ch.id)"
                  :key="sub.id"
                  type="button"
                  class="w-full flex items-center gap-2 pl-8 pr-3 py-2 rounded-xl text-sm transition-colors text-left"
                  :class="selectedChapterId === sub.id ? 'bg-primary/8 text-primary font-medium' : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground'"
                  @click="selectedChapterId = sub.id"
                >
                  <FileText :size="12" class="shrink-0 text-muted-foreground" />
                  <span class="flex-1 truncate">{{ sub.title }}</span>
                  <span class="text-xs text-muted-foreground shrink-0">{{ getResources(sub.id).length }}</span>
                </button>
              </template>
            </div>
          </div>
        </div>

        <div v-if="selectedChapterId" class="bg-white rounded-2xl border border-border overflow-hidden">
          <div class="px-4 py-3 border-b border-border flex items-center justify-between">
            <span class="text-sm font-semibold text-foreground">
              {{ selectedChapterTitle }}
            </span>
            <span class="text-xs text-muted-foreground">{{ getResources(selectedChapterId).length }} 份资料</span>
          </div>
          <div class="divide-y divide-border">
            <template v-if="getResources(selectedChapterId).length > 0">
              <div v-for="r in getResources(selectedChapterId)" :key="r.id" class="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                <component :is="fileIcon(r.type).icon" :size="16" class="shrink-0" :class="fileIcon(r.type).cls" />
                <div class="flex-1 min-w-0">
                  <button type="button" class="block max-w-full text-sm font-medium text-foreground truncate text-left hover:text-primary transition-colors" @click="previewResource = r">{{ r.name }}</button>
                  <div class="text-xs text-muted-foreground mt-0.5">{{ r.size }} · {{ r.uploadTime }}</div>
                </div>
                <button type="button" class="text-primary text-xs font-medium hover:underline shrink-0" @click="previewResource = r">预览</button>
                <a :href="r.url" :download="r.name" class="text-muted-foreground text-xs hover:text-foreground shrink-0">下载</a>
              </div>
            </template>
            <div v-else class="py-8 text-center text-sm text-muted-foreground">该章节暂无资料</div>
          </div>
        </div>

        <div v-if="!selectedChapterId" class="py-8 text-center text-sm text-muted-foreground">点击左侧章节查看资料</div>
      </div>

      <!-- ── Tab: 任务 ── -->
      <div v-if="tab === 1" class="space-y-3">
        <!-- 角色提示 -->
        <div v-if="myGroup" class="flex items-center gap-2 p-3 rounded-xl border text-sm" :class="CURRENT_ROLE === '组长' ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-blue-50 border-blue-100 text-blue-700'">
          <AlertCircle :size="14" class="shrink-0" />
          {{ CURRENT_ROLE === '组长' ? '你是组长，可以为组员指派子任务' : '你是组员，可以认领未指派的子任务' }}
        </div>

        <!-- 仅展示大任务列表，子任务与提交入口在任务详情 / 独立提交页 -->
        <button
          v-for="t in courseTaskList"
          :key="t.id"
          type="button"
          class="w-full text-left bg-white rounded-2xl border border-border p-4 hover:border-primary/40 hover:shadow-sm transition-all group"
          @click="router.push(`/student/tasks/${t.id}`)"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1.5 flex-wrap">
                <CheckSquare :size="15" class="text-primary shrink-0" />
                <span class="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{{ t.name }}</span>
                <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="taskStatusClass(t.status)">{{ t.status }}</span>
                <span v-if="t.peerReview" class="text-xs text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">互评</span>
              </div>
              <div class="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                <span class="flex items-center gap-1"><Clock :size="10" />截止 {{ t.deadline }}</span>
                <span class="flex items-center gap-1"><BookOpen :size="10" />{{ t.type }}</span>
                <div class="flex gap-0.5">
                  <Star
                    v-for="i in 5"
                    :key="i"
                    :size="11"
                    :class="i <= t.difficulty ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'"
                  />
                </div>
              </div>
            </div>
            <ChevronRight :size="16" class="text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
          </div>

          <!-- 本组子任务进度（不逐条列出） -->
          <div v-if="subProgress(t.id).total > 0" class="mt-3 pt-3 border-t border-border">
            <div class="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
              <span>本组子任务进度</span>
              <span class="font-semibold text-foreground">{{ subProgress(t.id).done }}/{{ subProgress(t.id).total }}</span>
            </div>
            <div class="h-1.5 bg-muted rounded-full overflow-hidden">
              <div class="h-full bg-primary rounded-full transition-all" :style="{ width: `${subProgress(t.id).pct}%` }" />
            </div>
          </div>
        </button>

        <div v-if="courseTaskList.length === 0" class="py-8 text-center text-sm text-muted-foreground bg-white rounded-2xl border border-border">
          本课程暂无任务
        </div>
      </div>

      <!-- ── Tab: 小组 ── -->
      <div v-if="tab === 2" class="space-y-3">
        <div v-if="joinedGroupId" class="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
          <Users :size="15" class="text-emerald-600 shrink-0" />
          <span class="text-sm text-emerald-700 font-medium flex-1 truncate">
            你已加入「{{ joinedGroupName }}」
          </span>
          <button type="button" class="flex items-center gap-1 text-xs text-primary font-medium hover:underline shrink-0" @click="router.push('/student/group')">
            <GitBranch :size="11" />小组空间
          </button>
        </div>
        <div v-for="g in courseGroupList" :key="g.id" class="bg-white rounded-2xl border border-border p-4">
          <div class="flex items-start justify-between gap-2 mb-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
                {{ g.name[0] }}
              </div>
              <div>
                <div class="font-semibold text-foreground text-sm">{{ g.name }}</div>
                <div class="text-xs text-muted-foreground mt-0.5">组长：{{ g.leader }}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-xs text-muted-foreground">{{ g.members.length }} 人</span>
              <button
                v-if="joinedGroupId === g.id"
                type="button"
                class="flex items-center gap-1 h-8 px-3 border border-red-200 text-red-500 rounded-xl text-xs font-medium hover:bg-red-50 transition-colors"
                @click="handleLeave(g.name)"
              >
                <UserMinus :size="12" />退出
              </button>
              <button
                v-else
                type="button"
                :disabled="!!joinedGroupId && joinedGroupId !== g.id"
                class="flex items-center gap-1 h-8 px-3 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                @click="handleJoin(g.id, g.name)"
              >
                <UserPlus :size="12" />加入
              </button>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <span v-for="m in g.members" :key="m" class="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{{ m }}</span>
          </div>
        </div>
        <div v-if="courseGroupList.length === 0" class="py-10 text-center text-sm text-muted-foreground bg-white rounded-2xl border border-border">
          本课程暂无小组，请等待任课教师创建小组
        </div>
      </div>
    </div>

    <ResourcePreview :resource="previewResource" @close="previewResource = null" />
  </StudentLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import ResourcePreview from '@/components/ResourcePreview.vue';
import { studentCourses, courseChapters, courseResources, groups, tasks, confirmedSubTasks, courseGroups, refreshGroups } from '@/data/appData';
import http from '@/services/http';
import { authState } from '@/services/auth';
import {
  ArrowLeft, Folder, FolderOpen, ChevronRight, ChevronDown,
  FileText, FileSpreadsheet, File, MonitorPlay,
  Users, UserPlus, UserMinus, CheckSquare, Clock, BookOpen,
  Star, Upload, X, User, AlertCircle, GitBranch,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const TABS = ['章节资料', '任务', '小组'];

const FILE_ICONS = {
  pdf: { icon: FileText, cls: 'text-red-500' },
  xlsx: { icon: FileSpreadsheet, cls: 'text-emerald-600' },
  xls: { icon: FileSpreadsheet, cls: 'text-emerald-600' },
  pptx: { icon: MonitorPlay, cls: 'text-orange-500' },
  docx: { icon: FileText, cls: 'text-blue-500' },
};
const fileIcon = (type) => FILE_ICONS[type] ?? { icon: File, cls: 'text-muted-foreground' };

const DIFF_CLASS = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};
const diffClass = (d) => DIFF_CLASS[d] ?? 'bg-muted text-muted-foreground';

// 当前登录学生及其在小组中的角色
const CURRENT_USER = authState.user?.name || '';
const route = useRoute();
const router = useRouter();

const course = computed(() => studentCourses.find((c) => c.id === route.params.id) || {});
const courseId = computed(() => course.value?.id || '');
const CURRENT_ROLE = computed(() => {
  // 优先使用后端返回的“我在本组的角色”，再回退到成员列表/组长姓名
  if (myGroup.value?.myRole) return myGroup.value.myRole;
  const detail = courseGroups[courseId.value];
  const byMember = detail?.members?.find((m) => m.name === CURRENT_USER)?.role;
  if (byMember) return byMember;
  const group = groups.find((g) => g.courseId === courseId.value && g.isMember);
  return group?.leader === CURRENT_USER ? '组长' : '组员';
});

const toastError = (e) => toast.error(e?.response?.data?.message || e?.message || '操作失败');

const tab = ref(0);
const previewResource = ref(null);

// ── 章节树状态 ──
const chapters = computed(() => courseChapters.filter((c) => c.courseId === courseId.value));
const expandedChapters = ref([]);
const selectedChapterId = ref(null);

const isExpanded = (id) => expandedChapters.value.includes(id);
const toggleChapter = (chId) => {
  const next = [...expandedChapters.value];
  const idx = next.indexOf(chId);
  if (idx >= 0) next.splice(idx, 1); else next.push(chId);
  expandedChapters.value = next;
};
const selectChapter = (chId) => {
  toggleChapter(chId);
  selectedChapterId.value = chId;
};
const rootChapters = computed(() => chapters.value.filter((c) => !c.parentId).sort((a, b) => a.order - b.order));
const getChildren = (parentId) => chapters.value.filter((c) => c.parentId === parentId).sort((a, b) => a.order - b.order);
const getResources = (chapterId) => courseResources.filter((r) => r.chapterId === chapterId);
const selectedChapterTitle = computed(() => chapters.value.find((c) => c.id === selectedChapterId.value)?.title);

// ── 小组状态 ──
const courseGroupList = computed(() => groups.filter((g) => g.courseId === course.value?.id));
const myGroup = computed(() => courseGroupList.value.find((g) => g.isMember) || null);
const joinedGroupId = computed(() => myGroup.value?.id ?? null);
const joinedGroupName = computed(() => myGroup.value?.name);
const groupMembersForCourse = computed(() => myGroup.value?.members ?? []);

const handleJoin = async (groupId, groupName) => {
  try {
    await http.post(`/groups/${groupId}/join`);
    await refreshGroups();
    toast.success(`已加入「${groupName}」`, { description: '你现在是该小组成员' });
  } catch (e) {
    toastError(e);
  }
};
const handleLeave = async (groupName) => {
  const target = myGroup.value;
  if (!target) return;
  try {
    await http.post(`/groups/${target.id}/leave`);
    await refreshGroups();
    toast.success(`已退出「${groupName}」`);
  } catch (e) {
    toastError(e);
  }
};

// ── 任务Tab状态 ──
// 课程任务列表：只展示大任务，子任务与提交入口在任务详情 / 独立提交页
const courseTaskList = computed(() => tasks.filter((t) => t.courseId === courseId.value));

// 本组子任务进度（按大任务聚合，不逐条渲染）
function subProgress(taskId) {
  const subs = confirmedSubTasks[`${taskId}--${joinedGroupId.value}`] ?? [];
  const total = subs.length;
  const done = subs.filter((s) => ['已完成', '已通过'].includes(s.status)).length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

const taskStatusClass = (status) =>
  status === '已完成' ? 'bg-emerald-50 text-emerald-700'
    : status === '已逾期' ? 'bg-red-50 text-red-600'
      : status === '未开始' ? 'bg-muted text-muted-foreground'
        : 'bg-amber-50 text-amber-700';
</script>
