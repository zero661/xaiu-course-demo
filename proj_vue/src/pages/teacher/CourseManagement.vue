<template>
  <TeacherLayout>
    <div class="space-y-5">
      <!-- 页面标题 -->
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 class="text-2xl font-bold text-foreground">我的教学班</h1>
          <p class="text-muted-foreground text-sm mt-1">
            教务处统一开课并指定任课教师，教学班按学期组织，可管理小组与任务
          </p>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          v-for="s in stats"
          :key="s.label"
          class="bg-white rounded-2xl border border-border p-4 hover:shadow-md transition-shadow"
        >
          <div class="text-2xl font-bold text-foreground">{{ s.value }}</div>
          <div class="flex items-center gap-1.5 mt-1">
            <component :is="s.icon" :size="14" class="text-muted-foreground" />
            <span class="text-sm text-muted-foreground">{{ s.label }}</span>
          </div>
        </div>
      </div>

      <!-- 工具栏 -->
      <div class="bg-white rounded-2xl border border-border p-4">
        <div class="flex flex-col md:flex-row gap-3">
          <div class="relative flex-1">
            <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              v-model="search"
              type="text"
              placeholder="搜索课程名称或编号"
              class="w-full h-10 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
          <select
            v-model="semesterId"
            class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer"
          >
            <option value="all">全部学期</option>
            <option v-for="s in semesterOptions" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
          <div class="flex items-center gap-2 h-10 px-3 rounded-xl bg-muted/60 text-xs text-muted-foreground shrink-0">
            <Info :size="14" />教学班由教务处统一开课
          </div>
          <div class="flex items-center gap-1 p-1 rounded-xl border border-border shrink-0">
            <button
              type="button"
              class="flex items-center justify-center w-8 h-8 rounded-lg transition-colors"
              :class="viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted/60'"
              title="列表查看"
              @click="viewMode = 'list'"
            >
              <List :size="15" />
            </button>
            <button
              type="button"
              class="flex items-center justify-center w-8 h-8 rounded-lg transition-colors"
              :class="viewMode === 'card' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted/60'"
              title="卡片查看"
              @click="viewMode = 'card'"
            >
              <LayoutGrid :size="15" />
            </button>
          </div>
        </div>
      </div>

      <!-- 教学班表格 -->
      <div v-if="viewMode === 'list'" class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[960px]">
            <thead class="bg-muted/50">
              <tr>
                <th
                  v-for="h in ['课程名称', '教学班', '课程编号', '学期', '学生', '小组', '任务', '上课安排', '状态', '操作']"
                  :key="h"
                  class="text-left px-5 h-12 text-muted-foreground text-sm font-medium whitespace-nowrap"
                >{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="c in filtered" :key="c.id" class="hover:bg-muted/30 transition-colors cursor-pointer" @click="router.push(`/teacher/courses/${c.id}`)">
                <td class="px-5 h-16 whitespace-nowrap">
                  <div class="font-medium text-foreground">{{ c.name }}</div>
                  <div class="text-xs text-muted-foreground mt-0.5">{{ c.credits }} 学分</div>
                </td>
                <td class="px-5 h-16 text-foreground text-sm whitespace-nowrap">{{ c.classNo }} 班</td>
                <td class="px-5 h-16 text-muted-foreground text-sm whitespace-nowrap">{{ c.code }}</td>
                <td class="px-5 h-16 text-muted-foreground text-sm whitespace-nowrap">{{ c.semester }}</td>
                <td class="px-5 h-16 text-foreground text-sm whitespace-nowrap">{{ c.students }} / {{ c.capacity }}</td>
                <td class="px-5 h-16 text-foreground text-sm whitespace-nowrap">{{ c.groups }}</td>
                <td class="px-5 h-16 text-foreground text-sm whitespace-nowrap">{{ c.tasks }}</td>
                <td class="px-5 h-16 text-sm text-muted-foreground whitespace-nowrap">
                  <div>{{ c.schedule || '未排课' }}</div>
                  <div class="text-xs mt-0.5">{{ c.classroom || '-' }}</div>
                </td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <span
                    class="text-xs px-2.5 py-1 rounded-full font-medium"
                    :class="c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : c.status === '已结课' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'"
                  >
                    {{ c.status }}
                  </span>
                </td>
                <td class="px-5 h-16 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <button type="button" class="text-primary text-sm hover:underline" @click.stop="router.push(`/teacher/courses/${c.id}`)">详情</button>
                    <button type="button" class="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground" @click.stop="openEdit(c.id)">
                      <Edit2 :size="13" />编辑
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!filtered.length">
                <td colspan="10" class="px-5 py-12 text-center text-sm text-muted-foreground">
                  当前学期暂无教学班，请等待教务处开课
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 教学班卡片 -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div
          v-for="c in filtered"
          :key="c.id"
          class="group bg-white rounded-2xl border border-border p-5 hover:shadow-md hover:border-primary/40 transition-all flex flex-col gap-3 cursor-pointer"
          role="button"
          tabindex="0"
          @click="router.push(`/teacher/courses/${c.id}`)"
          @keydown.enter="router.push(`/teacher/courses/${c.id}`)"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="font-semibold text-foreground truncate">{{ c.name }}</div>
              <div class="text-xs text-muted-foreground mt-0.5">{{ c.code }} · {{ c.classNo }} 班 · {{ c.credits }} 学分</div>
            </div>
            <span
              class="text-xs px-2.5 py-1 rounded-full font-medium shrink-0"
              :class="c.status === '进行中' ? 'bg-emerald-50 text-emerald-700' : c.status === '已结课' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'"
            >{{ c.status }}</span>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-muted/50 py-2">
              <div class="text-lg font-bold text-foreground">{{ c.students }}</div>
              <div class="text-xs text-muted-foreground">学生</div>
            </div>
            <div class="rounded-xl bg-muted/50 py-2">
              <div class="text-lg font-bold text-foreground">{{ c.groups }}</div>
              <div class="text-xs text-muted-foreground">小组</div>
            </div>
            <div class="rounded-xl bg-muted/50 py-2">
              <div class="text-lg font-bold text-foreground">{{ c.tasks }}</div>
              <div class="text-xs text-muted-foreground">任务</div>
            </div>
          </div>
          <div class="text-xs text-muted-foreground space-y-0.5">
            <div>{{ c.semester }}</div>
            <div>{{ c.schedule || '未排课' }} · {{ c.classroom || '-' }}</div>
          </div>
          <div class="flex items-center justify-between gap-3 pt-1 border-t border-border">
            <span class="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary transition-colors">
              点击卡片进入教学班
            </span>
            <button
              type="button"
              class="flex items-center gap-1 text-muted-foreground text-sm hover:text-foreground"
              @click.stop="openEdit(c.id)"
            >
              <Edit2 :size="13" />编辑
            </button>
          </div>
        </div>
        <div v-if="!filtered.length" class="col-span-full bg-white rounded-2xl border border-border py-12 text-center text-sm text-muted-foreground">
          当前学期暂无教学班，请等待教务处开课
        </div>
      </div>
    </div>

    <!-- 编辑教学班弹窗 -->
    <div v-if="modalMode" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40" @click="closeModal" />
      <div class="relative bg-white rounded-2xl border border-border w-full max-w-[calc(100%-2rem)] md:max-w-xl max-h-[90dvh] overflow-y-auto p-6">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-lg font-bold text-foreground">编辑教学班</h3>
          <button type="button" class="text-muted-foreground hover:text-foreground" @click="closeModal"><X :size="20" /></button>
        </div>

        <!-- 基本信息（教务处维护，只读） -->
        <div class="grid grid-cols-2 gap-3 p-4 rounded-xl bg-muted/40 text-sm">
          <div>
            <div class="text-xs text-muted-foreground">课程</div>
            <div class="font-medium text-foreground mt-0.5">{{ form.name }} {{ form.classNo }}班</div>
          </div>
          <div>
            <div class="text-xs text-muted-foreground">课程编号</div>
            <div class="font-medium text-foreground mt-0.5">{{ form.code }}</div>
          </div>
          <div>
            <div class="text-xs text-muted-foreground">学期</div>
            <div class="font-medium text-foreground mt-0.5">{{ form.semester }}</div>
          </div>
          <div>
            <div class="text-xs text-muted-foreground">上课安排</div>
            <div class="font-medium text-foreground mt-0.5">{{ form.schedule || '未排课' }} · {{ form.classroom || '-' }}</div>
          </div>
        </div>

        <div class="space-y-4 mt-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">教学班状态</label>
            <select v-model="form.status" :class="inputCls">
              <option v-for="s in CLASS_STATUS" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">教学班说明</label>
            <textarea
              v-model="form.description"
              rows="3"
              placeholder="可填写课程要求、分组说明等"
              :class="[inputCls, 'h-auto py-2.5 resize-none']"
            />
          </div>
        </div>

        <div class="flex gap-3 mt-5">
          <button
            type="button"
            class="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
            @click="handleSubmit"
          >
            保存修改
          </button>
          <button
            type="button"
            class="flex-1 h-11 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors"
            @click="closeModal"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import { courses, semesters, currentSemester, refreshAppData } from '@/data/appData';
import { useDebounce } from '@/composables/useDebounce';
import http from '@/services/http';
import { Search, BookOpen, Users, TrendingUp, Edit2, X, Info, List, LayoutGrid } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const CLASS_STATUS = ['未开课', '进行中', '已结课'];
const inputCls = 'w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

const router = useRouter();
const localCourses = ref(courses.map((c) => ({ ...c })));
const search = ref('');
const debouncedSearch = useDebounce(search, 250);
const semesterId = ref(currentSemester.id || semesters.find((s) => s.isCurrent)?.id || 'all');
const viewMode = ref('card');

const semesterOptions = computed(() => semesters.map((s) => ({ id: s.id, name: s.name })));

const stats = computed(() => [
  { label: '教学班总数', value: localCourses.value.length, icon: BookOpen },
  { label: '学生人数', value: localCourses.value.reduce((sum, c) => sum + (c.students || 0), 0), icon: Users },
  { label: '小组总数', value: localCourses.value.reduce((sum, c) => sum + (c.groups || 0), 0), icon: Users },
  { label: '进行中教学班', value: localCourses.value.filter((c) => c.status === '进行中').length, icon: TrendingUp },
]);

// 编辑弹窗
const modalMode = ref(null);
const editingId = ref(null);
const form = ref({ name: '', code: '', classNo: '', semester: '', schedule: '', classroom: '', description: '', status: '进行中' });

const openEdit = (id) => {
  const c = localCourses.value.find((x) => x.id === id);
  if (!c) return;
  form.value = {
    name: c.name, code: c.code, classNo: c.classNo || '01', semester: c.semester,
    schedule: c.schedule || '', classroom: c.classroom || '',
    description: c.description || '', status: c.status || '进行中',
  };
  editingId.value = id;
  modalMode.value = 'edit';
};

const closeModal = () => {
  modalMode.value = null;
};

const handleSubmit = async () => {
  try {
    await http.put(`/courses/${editingId.value}`, {
      description: form.value.description || '',
      status: form.value.status,
    });
    await refreshAppData();
    localCourses.value = courses.map((c) => ({ ...c }));
    toast.success('教学班已更新');
    modalMode.value = null;
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

const filtered = computed(() =>
  localCourses.value.filter((c) => {
    const keyword = debouncedSearch.value.trim();
    const matchSearch = !keyword || c.name.includes(keyword) || c.code.includes(keyword);
    const matchSem = semesterId.value === 'all' || c.semesterId === semesterId.value;
    return matchSearch && matchSem;
  })
);
</script>
