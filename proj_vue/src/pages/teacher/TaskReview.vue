<template>
  <TeacherLayout>
    <div class="flex items-center gap-2 mb-4">
      <button
        type="button"
        class="flex items-center gap-1 h-9 px-3 border border-border rounded-xl text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
        @click="router.back()"
      >
        <ArrowLeft :size="15" />返回任务详情
      </button>
    </div>

    <div class="mb-4">
      <h1 class="text-xl font-bold text-foreground flex items-center gap-2 flex-wrap">
        <FileText :size="20" class="text-primary" />批改作业
        <span v-if="task" class="text-base font-medium text-muted-foreground">· {{ task.name }}</span>
        <span v-if="task" class="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{{ task.assignee || '小组' }}作业</span>
      </h1>
      <p class="text-sm text-muted-foreground mt-1">按小组、组员逐级查看；已打回记录不再显示，学生重新提交后会进入待批改。</p>
    </div>

    <div class="grid grid-cols-3 gap-3 mb-4">
      <div class="bg-white border border-border rounded-2xl p-3"><div class="text-2xl font-bold text-foreground">{{ taskSubs.length }}</div><div class="text-xs text-muted-foreground mt-0.5">当前提交</div></div>
      <div class="bg-white border border-border rounded-2xl p-3"><div class="text-2xl font-bold text-amber-500">{{ pendingSubs.length }}</div><div class="text-xs text-muted-foreground mt-0.5">待批改</div></div>
      <div class="bg-white border border-border rounded-2xl p-3"><div class="text-2xl font-bold text-emerald-600">{{ reviewedSubs.length }}</div><div class="text-xs text-muted-foreground mt-0.5">已批改</div></div>
    </div>

    <div v-if="taskSubs.length === 0" class="bg-white border border-border rounded-2xl p-10 text-center text-sm text-muted-foreground">
      暂无可显示的提交。已打回的历史提交会隐藏，学生重新提交后将在这里出现。
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-4">
      <div class="bg-white border border-border rounded-2xl overflow-hidden self-start">
        <div class="p-3 border-b border-border">
          <div class="grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-xl">
            <button
              type="button"
              class="h-8 rounded-lg text-xs font-medium transition-colors"
              :class="reviewMode === 'pending' ? 'bg-white text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'"
              @click="reviewMode = 'pending'"
            >待批改（{{ pendingSubs.length }}）</button>
            <button
              type="button"
              class="h-8 rounded-lg text-xs font-medium transition-colors"
              :class="reviewMode === 'reviewed' ? 'bg-white text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'"
              @click="reviewMode = 'reviewed'"
            >已批改（{{ reviewedSubs.length }}）</button>
          </div>
        </div>

        <div class="max-h-[calc(100vh-290px)] overflow-y-auto p-2 space-y-2">
          <section v-for="group in reviewGroups" :key="group.id" class="border border-border rounded-xl overflow-hidden">
            <button
              type="button"
              class="w-full flex items-center gap-2 px-3 py-2.5 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
              @click="toggleGroup(group.id)"
            >
              <ChevronDown v-if="!collapsedGroupIds.has(group.id)" :size="14" class="text-muted-foreground shrink-0" />
              <ChevronRight v-else :size="14" class="text-muted-foreground shrink-0" />
              <Users :size="13" class="text-primary shrink-0" />
              <span class="text-sm font-semibold text-foreground">{{ group.name }}</span>
              <span class="ml-auto text-xs text-muted-foreground">{{ group.total }} 份</span>
            </button>

            <div v-if="!collapsedGroupIds.has(group.id)" class="divide-y divide-border">
              <div v-for="member in group.members" :key="member.name" class="px-3 py-2.5">
                <div class="flex items-center gap-1.5 mb-2">
                  <User :size="12" class="text-muted-foreground" />
                  <span class="text-xs font-semibold text-foreground">{{ member.name }}</span>
                  <span class="text-xs text-muted-foreground ml-auto">{{ member.subs.length }} 份作业</span>
                </div>
                <div class="space-y-1.5 pl-4 border-l-2 border-muted ml-1">
                  <button
                    v-for="sub in member.subs"
                    :key="sub.id"
                    type="button"
                    class="w-full text-left px-2.5 py-2 rounded-lg border transition-colors"
                    :class="selected?.id === sub.id ? 'border-primary bg-primary/5' : 'border-transparent hover:bg-muted/40'"
                    @click="selectSub(sub)"
                  >
                    <div class="flex items-center gap-2">
                      <span class="text-xs font-medium text-foreground truncate">{{ subtaskNameOf(sub) }}</span>
                      <span class="text-[11px] px-1.5 py-0.5 rounded-full font-medium ml-auto shrink-0" :class="statusClass(sub.status)">{{ sub.status }}</span>
                    </div>
                    <div class="text-[11px] text-muted-foreground mt-1 flex items-center gap-1"><Clock :size="10" />{{ sub.time }}</div>
                  </button>
                </div>
              </div>
            </div>
          </section>
          <div v-if="reviewGroups.length === 0" class="p-8 text-center text-xs text-muted-foreground">
            {{ reviewMode === 'pending' ? '暂无待批改作业' : '暂无已批改作业' }}
          </div>
        </div>
      </div>

      <div class="bg-white border border-border rounded-2xl p-4 min-h-[300px] self-start">
        <div v-if="!selected" class="h-full flex flex-col items-center justify-center text-sm text-muted-foreground py-10">
          <FileText :size="32" class="opacity-40 mb-2" />
          请从左侧按小组、组员选择一份作业
        </div>
        <template v-else>
          <div class="flex items-start justify-between gap-2 mb-3 pb-3 border-b border-border">
            <div>
              <div class="flex items-center gap-2 flex-wrap mb-1">
                <span class="font-bold text-foreground">{{ selected.student || '匿名' }}</span>
                <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="statusClass(selected.status)">{{ selected.status }}</span>
              </div>
              <div class="text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
                <span class="flex items-center gap-1"><Users :size="11" />{{ groupNameOf(selected) }}</span>
                <span class="flex items-center gap-1"><FileText :size="11" />{{ subtaskNameOf(selected) }}</span>
                <span class="flex items-center gap-1"><Clock :size="11" />提交于 {{ selected.time }}</span>
              </div>
            </div>
          </div>

          <div class="mb-4">
            <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">提交内容</div>
            <pre v-if="selected.content" class="whitespace-pre-wrap break-words bg-muted/30 border border-border rounded-xl p-3 text-sm text-foreground max-h-56 overflow-auto font-sans">{{ selected.content }}</pre>
            <div v-else class="text-sm text-muted-foreground italic">（无文字内容）</div>
          </div>

          <div class="mb-4">
            <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">附件（{{ (selected.files || []).length }}）</div>
            <div v-if="(selected.files || []).length === 0" class="text-sm text-muted-foreground italic">（无附件）</div>
            <div v-else class="space-y-1.5">
              <div v-for="(f, i) in selected.files" :key="i" class="flex items-center justify-between gap-2 bg-muted/30 border border-border rounded-xl px-3 py-2">
                <div class="min-w-0 flex-1">
                  <div class="text-sm text-foreground truncate">{{ f.name }}</div>
                  <div class="text-xs text-muted-foreground">{{ f.type || '文件' }}<span v-if="f.size"> · {{ formatSize(f.size) }}</span></div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button v-if="isTextFile(f)" type="button" class="h-7 px-2 flex items-center gap-1 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5" @click="previewTextFile(f)"><Eye :size="12" />预览</button>
                  <a :href="f.url" :download="f.name" class="h-7 px-2 flex items-center gap-1 text-xs text-foreground border border-border rounded-lg hover:bg-muted/50"><Download :size="12" />下载</a>
                </div>
              </div>
            </div>
          </div>

          <div v-if="selected.feedback" class="mb-4">
            <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">批改反馈</div>
            <div class="bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-sm text-amber-800 whitespace-pre-wrap">{{ selected.feedback }}</div>
          </div>

          <div v-if="selected.status === '待审核'" class="border-t border-border pt-3">
            <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">批改操作</div>
            <textarea
              v-model="rejectReason"
              rows="3"
              placeholder="打回原因或批改说明（建议填写）"
              class="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none focus:border-primary transition-colors resize-none"
            ></textarea>
            <div class="flex items-center gap-2 mt-2">
              <button type="button" class="h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-1" @click="review('已通过')">
                <CheckCircle2 :size="15" />通过并移入已批改
              </button>
              <button type="button" class="h-9 px-4 border border-red-200 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-50 transition-colors flex items-center gap-1" @click="review('已打回')">
                <XCircle :size="15" />打回
              </button>
            </div>
          </div>
          <div v-else class="border-t border-border pt-3 text-xs text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2.5 flex items-center gap-2">
            <CheckCircle2 :size="14" />该作业已批改，仅可查看，不能再次打回。
          </div>
        </template>
      </div>
    </div>

    <div v-if="previewFile" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="previewFile = null">
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <div class="flex items-center justify-between px-4 h-12 border-b border-border">
          <span class="font-semibold text-foreground truncate">{{ previewFile.name }}</span>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="previewFile = null"><X :size="18" /></button>
        </div>
        <pre class="flex-1 overflow-auto p-4 text-sm text-foreground bg-muted/20 whitespace-pre-wrap break-words font-mono">{{ previewFile.content }}</pre>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import { tasks, subTasks, groups, submissions, refreshTasks } from '@/data/appData';
import http from '@/services/http';
import { toast } from 'vue-sonner';
import {
  ArrowLeft, FileText, Download, Eye, X, User, Users, Clock, CheckCircle2, XCircle,
  ChevronDown, ChevronRight,
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const taskId = route.params.taskId;
const task = computed(() => tasks.find((t) => t.id === taskId));

// 教师端不展示已打回历史；学生重新提交会生成新的待审核记录
const taskSubs = computed(() => submissions.filter((s) => s.taskId === taskId && s.status !== '已打回'));
const pendingSubs = computed(() => taskSubs.value.filter((s) => s.status === '待审核'));
const reviewedSubs = computed(() => taskSubs.value.filter((s) => s.status !== '待审核'));
const reviewMode = ref('pending');
const filteredSubs = computed(() => reviewMode.value === 'pending' ? pendingSubs.value : reviewedSubs.value);

const groupNameOf = (sub) => {
  if (task.value?.assignee === '个人') return '个人作业';
  return groups.find((g) => g.id === sub.groupId)?.name || '未分组';
};
const subtaskNameOf = (sub) => {
  if (!sub.subtaskId) return task.value?.assignee === '个人' ? '个人作业' : '小组整体成果';
  return subTasks.find((s) => s.id === sub.subtaskId)?.name || '未知子任务';
};

// 先按小组，再按组员组织提交；个人作业使用独立的个人分组
const reviewGroups = computed(() => {
  const source = filteredSubs.value;
  if (task.value?.assignee === '个人') {
    return source.length ? [{ id: '__personal__', name: '个人作业', total: source.length, members: membersOf(source, null) }] : [];
  }
  const ids = [...new Set(source.map((s) => s.groupId || '__ungrouped__'))];
  return ids.map((id) => {
    const group = groups.find((g) => g.id === id) || null;
    const list = source.filter((s) => (s.groupId || '__ungrouped__') === id);
    return { id, name: group?.name || '未分组', total: list.length, members: membersOf(list, group) };
  });
});

function membersOf(list, group) {
  const names = [...new Set(list.map((s) => s.student || '匿名'))];
  const order = group?.members || [];
  names.sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
  return names.map((name) => ({ name, subs: list.filter((s) => (s.student || '匿名') === name) }));
}

const collapsedGroupIds = ref(new Set());
function toggleGroup(id) {
  const next = new Set(collapsedGroupIds.value);
  next.has(id) ? next.delete(id) : next.add(id);
  collapsedGroupIds.value = next;
}

const selectedId = ref('');
const selected = computed(() => filteredSubs.value.find((s) => s.id === selectedId.value) || null);
const rejectReason = ref('');
function selectSub(sub) {
  selectedId.value = sub?.id || '';
  rejectReason.value = sub?.feedback || '';
}

watch([filteredSubs, reviewMode], () => {
  if (!filteredSubs.value.some((s) => s.id === selectedId.value)) {
    const querySubtask = String(route.query.sub || '');
    const initial = filteredSubs.value.find((s) => s.subtaskId === querySubtask) || filteredSubs.value[0];
    selectSub(initial || null);
  }
}, { immediate: true });

const statusClass = (st) => {
  if (st === '已通过') return 'bg-emerald-50 text-emerald-700';
  if (st === '已打回') return 'bg-red-50 text-red-600';
  if (st === '已驳回') return 'bg-zinc-100 text-zinc-500';
  return 'bg-amber-50 text-amber-700';
};

const TEXT_EXTS = ['txt', 'md', 'js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'h', 'go', 'sql', 'json', 'csv', 'log', 'xml', 'html', 'css', 'vue', 'sh', 'yml', 'yaml'];
const isTextFile = (f) => {
  const name = (f.name || '').toLowerCase();
  const dot = name.lastIndexOf('.');
  return dot >= 0 && TEXT_EXTS.includes(name.slice(dot + 1));
};
const previewFile = ref(null);
async function previewTextFile(f) {
  previewFile.value = { name: f.name, content: '加载中…' };
  try {
    const res = await fetch(f.url);
    const text = await res.text();
    previewFile.value = { name: f.name, content: text };
  } catch (e) {
    previewFile.value = { name: f.name, content: `预览失败：${e.message}` };
  }
}
const formatSize = (n) => {
  const value = Number(n);
  if (!value) return String(n || '');
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
};

async function review(status) {
  if (!selected.value || selected.value.status !== '待审核') return;
  try {
    await http.patch(`/tasks/submissions/${selected.value.id}/review`, {
      status,
      feedback: rejectReason.value.trim(),
    });
    await refreshTasks();
    toast.success(status === '已打回' ? '已打回，学生重新提交后会再次显示' : '已通过并移入已批改');
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
}
</script>
