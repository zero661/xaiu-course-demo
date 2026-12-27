<template>
  <AdminLayout>
    <div class="space-y-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-foreground">学生管理</h1>
          <p class="text-muted-foreground text-sm mt-1">
            <template v-if="selectedDeptId">
              {{ scopeText }} · 共 {{ filtered.length }} 名学生
            </template>
            <template v-else>
              全校共 {{ students.length }} 名学生 · 请按学院 → 年级 → 班级逐级查看名单
            </template>
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            class="flex items-center gap-2 h-10 px-4 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors"
            @click="downloadTemplate"
          >
            <Download :size="16" />
            下载模板
          </button>
          <button
            type="button"
            class="flex items-center gap-2 h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shrink-0"
            @click="openFilePicker"
          >
            <Upload :size="16" />
            导入学生
          </button>
        </div>
        <input ref="fileInputRef" type="file" accept=".xlsx,.xls" class="hidden" @change="handleImport" />
      </div>

      <p class="text-xs text-muted-foreground bg-muted/40 rounded-xl px-3 py-2">
        导入模板必填列：<span class="font-medium text-foreground">姓名、学号、班级、学院</span>；选填：年级、邮箱、电话。学院必须已在「学院管理」中存在，否则该行不会导入。
      </p>

      <div v-if="showImportResult" class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
        <div class="font-semibold text-emerald-800 flex items-center gap-2">
          <AlertCircle v-if="importSummary" :size="18" class="text-amber-600" />
          <CheckCircle v-else :size="18" />
          {{ importSummary || `解析完成，共 ${importedStudents.length} 条记录，${validImportRows.length} 条可导入` }}
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[760px] text-sm">
            <thead>
              <tr class="text-left">
                <th
                  v-for="h in importHeaders"
                  :key="h"
                  class="pr-4 pb-2 text-emerald-700 font-medium whitespace-nowrap"
                >{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-emerald-100">
              <tr v-for="s in importedStudents" :key="s.id" :class="s.reason ? 'bg-red-50/60' : ''">
                <td class="pr-4 py-2 font-medium text-emerald-900 whitespace-nowrap">{{ s.name || '-' }}</td>
                <td class="pr-4 py-2 text-emerald-700 whitespace-nowrap">{{ s.studentId || '-' }}</td>
                <td class="pr-4 py-2 text-emerald-700 whitespace-nowrap">{{ s.class || '-' }}</td>
                <td class="pr-4 py-2 text-emerald-700 whitespace-nowrap">{{ s.department || '-' }}</td>
                <td class="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{{ s.account || '-' }}</td>
                <td class="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{{ s.password || '-' }}</td>
                <td class="pr-4 py-2 whitespace-nowrap">
                  <span v-if="s.reason" class="text-xs text-red-600">{{ s.reason }}</span>
                  <span v-else class="text-xs text-emerald-600">校验通过</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex gap-3">
          <button
            type="button"
            class="h-9 px-5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!validImportRows.length || submittingImport"
            @click="confirmImport"
          >
            确认导入{{ validImportRows.length ? `（${validImportRows.length} 条）` : '' }}
          </button>
          <button type="button" class="h-9 px-5 border border-emerald-300 text-emerald-700 rounded-xl text-sm hover:bg-emerald-100 transition-colors" @click="closeImportPreview">
            取消
          </button>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-border p-4">
        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2">
            <span class="text-xs font-medium text-muted-foreground shrink-0">学院</span>
            <select
              v-model="selectedDeptId"
              class="h-9 min-w-[170px] px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer"
            >
              <option value="">请选择学院</option>
              <option v-for="d in departmentList" :key="d.id" :value="d.id">{{ d.name }}</option>
              <option v-if="orphanStudents.length" value="__orphan__">未匹配学院（{{ orphanStudents.length }}）</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-medium text-muted-foreground shrink-0">专业</span>
            <select
              v-model="selectedMajor"
              :disabled="!selectedDeptId"
              class="h-9 min-w-[130px] px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">全部专业</option>
              <option v-for="m in majorOptions" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-medium text-muted-foreground shrink-0">年级</span>
            <select
              v-model="selectedGrade"
              :disabled="!selectedDeptId"
              class="h-9 min-w-[130px] px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">全部年级</option>
              <option v-for="g in gradeOptions" :key="g" :value="g">{{ g }}</option>
            </select>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-medium text-muted-foreground shrink-0">班级</span>
            <select
              v-model="selectedClass"
              :disabled="!selectedDeptId"
              class="h-9 min-w-[150px] px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">全部班级</option>
              <option v-for="c in classOptions" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
          <div class="relative flex-1 min-w-[200px] max-w-sm ml-auto">
            <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              v-model="search"
              type="text"
              placeholder="在当前层级中搜索姓名、学号..."
              class="w-full h-9 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
        </div>
        <div v-if="selectedDeptId" class="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
          <Building2 :size="14" />
          <span class="font-medium text-foreground">{{ selectedDeptName }}</span>
          <ChevronRight :size="12" />
          <span>{{ selectedGrade || '全部年级' }}</span>
          <ChevronRight :size="12" />
          <span>{{ selectedClass || '全部班级' }}</span>
          <span class="ml-1">· 共 {{ filtered.length }} 人</span>
        </div>
      </div>

      <div
        v-if="isOrphanView && filtered.length"
        class="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700"
      >
        以下学生的学院不在学院管理中，可能是历史错误导入。请修正其学院归属或删除无效账号，避免数据游离于学院体系之外。
      </div>

      <div v-if="!selectedDeptId" class="bg-white rounded-2xl border border-border p-12 text-center">
        <div class="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
          <Building2 :size="22" class="text-muted-foreground" />
        </div>
        <p class="text-sm font-medium text-foreground">请先选择学院</p>
        <p class="text-xs text-muted-foreground mt-1">学生名单按「学院 → 年级 → 班级」逐级展示，避免一次性加载全部学生</p>
      </div>

      <div v-else class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[660px]">
            <thead class="bg-muted/50">
              <tr>
                <th
                  v-for="h in tableHeaders"
                  :key="h"
                  class="text-left px-4 h-11 text-muted-foreground text-sm font-medium whitespace-nowrap"
                >{{ h }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-if="!filtered.length">
                <td :colspan="tableHeaders.length" class="px-4 py-10 text-center text-sm text-muted-foreground">
                  当前层级下暂无学生
                </td>
              </tr>
              <tr
                v-for="s in filtered"
                :key="s.id"
                class="hover:bg-muted/30 transition-colors"
                :class="s.isNew ? 'bg-emerald-50/50' : ''"
              >
                <td class="px-4 h-14">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground text-xs font-semibold shrink-0">{{ s.name[0] }}</div>
                    <div>
                      <div class="text-sm font-medium text-foreground">{{ s.name }}</div>
                      <div v-if="s.isNew" class="text-xs text-emerald-600">新导入</div>
                    </div>
                  </div>
                </td>
                <td class="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ s.studentId }}</td>
                <td class="px-4 h-14 text-sm text-foreground whitespace-nowrap">{{ s.class }}</td>
                <td class="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ s.major || '-' }}</td>
                <td class="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ s.grade || '-' }}</td>
                <td class="px-4 h-14 text-sm whitespace-nowrap" :class="isOrphanView ? 'text-red-600' : 'text-muted-foreground'">{{ deptNameOf(s) }}</td>
                <td class="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ s.email }}</td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <span
                    class="text-xs px-2.5 py-1 rounded-full font-medium"
                    :class="s.status === '正常' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'"
                  >{{ s.status }}</span>
                </td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" title="查看"><Eye :size="15" /></button>
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" title="编辑"><Edit2 :size="15" /></button>
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" title="重置密码" @click="resetPassword(s.name)"><RotateCcw :size="15" /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue';
import AdminLayout from '@/components/layouts/AdminLayout.vue';
import { adminStudents, refreshAppData } from '@/data/appData';
import { useDebounce } from '@/composables/useDebounce';
import http from '@/services/http';
import { readExcelRows, pickCell, downloadExcelTemplate } from '@/utils/excel';
import { Upload, Search, RotateCcw, Eye, Edit2, CheckCircle, Download, Building2, ChevronRight, AlertCircle } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const importHeaders = ['姓名', '学号', '班级', '学院', '账号', '初始密码', '校验结果'];
const tableHeaders = ['学生', '学号', '班级', '专业', '年级', '学院', '邮箱', '状态', '操作'];

const students = computed(() => adminStudents.map((s) => ({ ...s })));
const search = ref('');
const debouncedSearch = useDebounce(search, 250);
const showImportResult = ref(false);
const importedStudents = ref([]);
const importSummary = ref('');
const submittingImport = ref(false);
const fileInputRef = ref(null);

const departmentList = ref([]);
const selectedDeptId = ref('');
const selectedMajor = ref('');
const selectedGrade = ref('');
const selectedClass = ref('');

const errorText = (e) => e?.response?.data?.message || e?.message || '操作失败';

function genStudentAccount(studentId) {
  return { account: studentId, password: `S@${studentId}` };
}

/** 2023001 → 2023级 */
function gradeFromId(studentId) {
  const m = /^(\d{4})/.exec(String(studentId || ''));
  return m ? `${m[1]}级` : '';
}

/** 学院清单：层级筛选与导入校验共用 */
const loadDepartments = async () => {
  try {
    const res = await http.get('/departments');
    departmentList.value = res?.data || [];
  } catch {
    departmentList.value = [];
  }
};
onMounted(loadDepartments);

const departmentById = computed(() => new Map(departmentList.value.map((d) => [d.id, d])));
const departmentByName = computed(() => new Map(departmentList.value.map((d) => [d.name, d])));

// 专业主数据：由「教务处 → 学院管理 → 专业」维护，学生筛选/导入与之一致
const deptMajors = ref([]);
const loadDeptMajors = async (deptId) => {
  if (!deptId || deptId === '__orphan__') { deptMajors.value = []; return; }
  try {
    const res = await http.get(`/departments/${deptId}/majors`);
    deptMajors.value = res?.data || [];
  } catch {
    deptMajors.value = [];
  }
};
const isOrphanView = computed(() => selectedDeptId.value === '__orphan__');
const selectedDeptName = computed(() =>
  isOrphanView.value ? '未匹配学院' : (departmentById.value.get(selectedDeptId.value)?.name || '')
);
/** 统一取学生实际所属学院 ID：优先 departmentId，兼容仅存名称的历史数据 */
function deptIdOf(s) {
  return s.departmentId || departmentByName.value.get(s.department)?.id || '';
}
/** 展示时优先取学院表的最新名称，学院改名后无需等待整页数据刷新 */
function deptNameOf(s) {
  return departmentById.value.get(deptIdOf(s))?.name || s.department || '-';
}
// 历史错误导入可能留下不属于任何学院的学生，单独归入“未匹配学院”便于管理员处理
const orphanStudents = computed(() =>
  students.value.filter((s) => !deptIdOf(s) || !departmentById.value.has(deptIdOf(s)))
);
const deptStudents = computed(() =>
  isOrphanView.value
    ? orphanStudents.value
    : students.value.filter((s) => deptIdOf(s) === selectedDeptId.value)
);

const majorOptions = computed(() => {
  // 合并「学院专业主数据」与「学生身上已有的专业」，既保持规范又能兼容历史数据
  const fromStudents = deptStudents.value.map((s) => s.major).filter(Boolean);
  const fromMaster = deptMajors.value.map((m) => m.name).filter(Boolean);
  return [...new Set([...fromMaster, ...fromStudents])].sort();
});

const gradeOptions = computed(() =>
  [...new Set(deptStudents.value
    .filter((s) => !selectedMajor.value || s.major === selectedMajor.value)
    .map((s) => s.grade).filter(Boolean))].sort()
);

const classOptions = computed(() =>
  [...new Set(
    deptStudents.value
      .filter((s) => !selectedGrade.value || s.grade === selectedGrade.value)
      .map((s) => s.class)
      .filter(Boolean)
  )].sort()
);

watch(selectedDeptId, (deptId) => {
  selectedMajor.value = '';
  selectedGrade.value = '';
  selectedClass.value = '';
  loadDeptMajors(deptId);
});
watch(selectedMajor, () => {
  selectedGrade.value = '';
  selectedClass.value = '';
});
watch(selectedGrade, () => {
  selectedClass.value = '';
});

const filtered = computed(() => {
  if (!selectedDeptId.value) return [];
  const kw = debouncedSearch.value.trim();
  return deptStudents.value.filter((s) => {
    if (selectedMajor.value && s.major !== selectedMajor.value) return false;
    if (selectedGrade.value && s.grade !== selectedGrade.value) return false;
    if (selectedClass.value && s.class !== selectedClass.value) return false;
    if (!kw) return true;
    return s.name.includes(kw) || s.studentId.includes(kw) || s.class.includes(kw);
  });
});

const scopeText = computed(() => {
  const parts = [selectedDeptName.value];
  if (selectedMajor.value) parts.push(selectedMajor.value);
  if (selectedGrade.value) parts.push(selectedGrade.value);
  if (selectedClass.value) parts.push(selectedClass.value);
  return parts.join(' · ');
});

const validImportRows = computed(() => importedStudents.value.filter((s) => !s.reason));

const openFilePicker = () => {
  fileInputRef.value?.click();
};

const downloadTemplate = () => {
  downloadExcelTemplate(
    '学生导入模板.xlsx',
    ['姓名', '学号', '班级', '专业', '年级', '学院', '邮箱', '电话'],
    ['张三', '2023001', '计算机2301班', '计算机科学与技术', '2023级', '计算机学院', 'zhangsan@example.com', '13800000000'],
  );
  toast.success('模板已下载', { description: '必填：姓名、学号、班级、学院；专业、年级选填' });
};

function parseStudentRows(rows) {
  return rows
    .map((row, i) => {
      const name = pickCell(row, ['姓名', '学生姓名']);
      const studentId = pickCell(row, ['学号', '学生学号', '账号']);
      if (!name && !studentId) return null;
      return {
        id: `S${Date.now()}${i}`, name, studentId,
        class: pickCell(row, ['班级', '行政班', '教学班']),
        grade: pickCell(row, ['年级']) || gradeFromId(studentId),
        major: pickCell(row, ['专业']),
        department: pickCell(row, ['学院', '院系']),
        email: pickCell(row, ['邮箱', '邮件']),
        phone: pickCell(row, ['电话', '手机']),
        status: '正常', ...genStudentAccount(studentId), isNew: true, reason: '',
      };
    })
    .filter(Boolean);
}

/** 导入前逐行校验：必须落在已存在的学院，并补齐班级 */
function validateStudentRow(row, deptByName) {
  if (!row.name) return '缺少姓名';
  if (!row.studentId) return '缺少学号';
  if (!row.class) return '缺少班级';
  if (!row.department) return '缺少学院';
  if (!deptByName.has(row.department)) return `学院「${row.department}」不存在`;
  return '';
}

const handleImport = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
    toast.error('文件格式错误，请上传 .xlsx 文件');
    return;
  }
  try {
    if (!departmentList.value.length) await loadDepartments();
    const deptByName = new Map(departmentList.value.map((d) => [d.name, d]));
    const rows = parseStudentRows(await readExcelRows(file)).map((row) => ({
      ...row,
      departmentId: deptByName.get(row.department)?.id || '',
      reason: validateStudentRow(row, deptByName),
    }));
    if (!rows.length) {
      toast.error('未解析到有效学生数据，请检查文件内容');
      return;
    }
    importedStudents.value = rows;
    importSummary.value = '';
    showImportResult.value = true;
    const invalid = rows.filter((r) => r.reason).length;
    if (invalid) {
      toast.warning(`解析完成，${rows.length - invalid} 条可导入，${invalid} 条需修正`, {
        description: '请查看下方校验结果',
      });
    } else {
      toast.success(`解析成功，共 ${rows.length} 条学生记录`);
    }
  } catch (err) {
    toast.error(errorText(err));
  } finally {
    if (fileInputRef.value) fileInputRef.value.value = '';
  }
};

const closeImportPreview = () => {
  showImportResult.value = false;
  importedStudents.value = [];
  importSummary.value = '';
};

const confirmImport = async () => {
  const rows = validImportRows.value;
  if (!rows.length) {
    toast.error('没有通过校验的记录，请先修正学院/班级后重新导入');
    return;
  }
  submittingImport.value = true;
  try {
    const res = await http.post('/users/import', {
      students: rows.map((s) => ({
        name: s.name, studentId: s.studentId, className: s.class, grade: s.grade, major: s.major,
        departmentId: s.departmentId, department: s.department,
        email: s.email, phone: s.phone,
      })),
    });
    await Promise.all([refreshAppData(true), loadDepartments()]);
    const created = res?.data?.created?.length ?? rows.length;
    const skipped = res?.data?.skipped || [];
    if (skipped.length) {
      // 后端仍有被拒绝的行：保留明细，明确展示失败原因
      importedStudents.value = skipped.map((s, i) => ({
        id: `F${Date.now()}${i}`,
        name: s.name || '-',
        studentId: s.studentId || s.account || '-',
        class: s.className || '-',
        department: s.department || '-',
        account: s.account || '-',
        password: '',
        reason: s.reason || '未导入',
      }));
      importSummary.value = `成功导入 ${created} 条，${skipped.length} 条未导入`;
      toast.warning(`成功导入 ${created} 条，${skipped.length} 条未导入`, { description: '请查看下方失败原因' });
    } else {
      closeImportPreview();
      toast.success('导入成功，账号密码已自动生成', { description: `共导入 ${created} 名学生` });
    }
  } catch (err) {
    toast.error(errorText(err));
  } finally {
    submittingImport.value = false;
  }
};

const resetPassword = async (name) => {
  const target = adminStudents.find((s) => s.name === name);
  if (!target) {
    toast.error('未找到该学生账号');
    return;
  }
  try {
    await http.post(`/users/${target.id}/reset-password`, {});
    await refreshAppData();
    toast.success(`已重置 ${name} 的密码`);
  } catch (err) {
    toast.error(errorText(err));
  }
};
</script>
