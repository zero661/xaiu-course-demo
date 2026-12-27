<template>
  <AdminLayout>
    <div class="space-y-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-foreground">教师管理</h1>
          <p class="text-muted-foreground text-sm mt-1">
            <template v-if="selectedDeptId">
              {{ selectedDeptIdLabel }} · 共 {{ filtered.length }} 名教师
            </template>
            <template v-else>
              全校共 {{ teachers.length }} 名教师 · 请先选择学院查看教师名单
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
            导入教师
          </button>
        </div>
        <input ref="fileInputRef" type="file" accept=".xlsx,.xls" class="hidden" @change="handleImport" />
      </div>

      <p class="text-xs text-muted-foreground bg-muted/40 rounded-xl px-3 py-2">
        导入模板必填列：<span class="font-medium text-foreground">姓名、工号、学院</span>；选填：职称、邮箱、电话。学院必须已在「学院管理」中存在，否则该行不会导入。
      </p>

      <!-- 导入预览 -->
      <div v-if="showImportResult" class="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <div class="font-semibold text-emerald-800 flex items-center gap-2">
            <AlertCircle v-if="importSummary" :size="18" class="text-amber-600" />
            <CheckCircle v-else :size="18" />
            {{ importSummary || `解析完成，共 ${importedTeachers.length} 条记录，${validImportRows.length} 条可导入` }}
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[720px] text-sm">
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
              <tr v-for="t in importedTeachers" :key="t.id" :class="t.reason ? 'bg-red-50/60' : ''">
                <td class="pr-4 py-2 font-medium text-emerald-900 whitespace-nowrap">{{ t.name || '-' }}</td>
                <td class="pr-4 py-2 text-emerald-700 whitespace-nowrap">{{ t.workId || '-' }}</td>
                <td class="pr-4 py-2 text-emerald-700 whitespace-nowrap">{{ t.department || '-' }}</td>
                <td class="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{{ t.account || '-' }}</td>
                <td class="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{{ t.password || '-' }}</td>
                <td class="pr-4 py-2 whitespace-nowrap">
                  <span v-if="t.reason" class="text-xs text-red-600">{{ t.reason }}</span>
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

      <!-- 层级筛选 -->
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
              <option v-if="orphanTeachers.length" value="__orphan__">未匹配学院（{{ orphanTeachers.length }}）</option>
            </select>
          </div>
          <div class="relative flex-1 min-w-[200px] max-w-sm ml-auto">
            <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              v-model="search"
              type="text"
              placeholder="在当前学院中搜索姓名、工号..."
              class="w-full h-9 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
        </div>
        <div v-if="selectedDeptId" class="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Building2 :size="14" />
          <span class="font-medium text-foreground">{{ selectedDeptIdLabel }}</span>
          <ChevronRight :size="12" />
          <span>教师名单</span>
          <span class="ml-1">· 共 {{ filtered.length }} 人</span>
        </div>
      </div>

      <div
        v-if="isOrphanView && filtered.length"
        class="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700"
      >
        以下教师的学院不在学院管理中，可能是历史错误导入。请修正其学院归属或删除无效账号。
      </div>

      <div v-if="!selectedDeptId" class="bg-white rounded-2xl border border-border p-12 text-center">
        <div class="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
          <Building2 :size="22" class="text-muted-foreground" />
        </div>
        <p class="text-sm font-medium text-foreground">请先选择学院</p>
        <p class="text-xs text-muted-foreground mt-1">教师名单按「学院 → 教师」逐级展示，避免一次性加载全部教师</p>
      </div>

      <!-- 表格 -->
      <div v-else class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[700px]">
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
                  该学院下暂无教师
                </td>
              </tr>
              <tr
                v-for="t in filtered"
                :key="t.id"
                class="hover:bg-muted/30 transition-colors"
                :class="t.isNew ? 'bg-emerald-50/50' : ''"
              >
                <td class="px-4 h-14">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">
                      {{ t.name[0] }}
                    </div>
                    <div>
                      <div class="text-sm font-medium text-foreground">{{ t.name }}</div>
                      <div v-if="t.isNew" class="text-xs text-emerald-600">新导入</div>
                    </div>
                  </div>
                </td>
                <td class="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ t.workId }}</td>
                <td class="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{{ t.email }}</td>
                <td class="px-4 h-14 text-sm whitespace-nowrap" :class="isOrphanView ? 'text-red-600' : 'text-foreground'">{{ deptNameOf(t) }}</td>
                <td class="px-4 h-14 text-sm text-foreground whitespace-nowrap">{{ t.courses }}</td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <span
                    class="text-xs px-2.5 py-1 rounded-full font-medium"
                    :class="t.status === '正常' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'"
                  >{{ t.status }}</span>
                </td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <div class="flex items-center gap-3">
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" title="查看"><Eye :size="15" /></button>
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" title="编辑"><Edit2 :size="15" /></button>
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" title="重置密码" @click="resetPassword(t.name)"><RotateCcw :size="15" /></button>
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
import { computed, ref, onMounted } from 'vue';
import AdminLayout from '@/components/layouts/AdminLayout.vue';
import { adminTeachers, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { useDebounce } from '@/composables/useDebounce';
import { readExcelRows, pickCell, downloadExcelTemplate } from '@/utils/excel';
import { Upload, Search, RotateCcw, Eye, Edit2, CheckCircle, Download, Building2, ChevronRight, AlertCircle } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const importHeaders = ['姓名', '工号', '学院', '账号', '初始密码', '校验结果'];
const tableHeaders = ['姓名', '工号', '邮箱', '所属院系', '课程数', '状态', '操作'];

const teachers = computed(() => adminTeachers.map((t) => ({ ...t })));
const search = ref('');
const debouncedSearch = useDebounce(search, 250);
const showImportResult = ref(false);
const importedTeachers = ref([]);
const importSummary = ref('');
const submittingImport = ref(false);
const fileInputRef = ref(null);
const departmentList = ref([]);
const selectedDeptId = ref('');

const errorText = (e) => e?.response?.data?.message || e?.message || '操作失败';

function genAccount(name, workId) {
  const pinyin = { 张: 'zhang', 李: 'li', 王: 'wang', 刘: 'liu', 陈: 'chen', 赵: 'zhao', 孙: 'sun', 周: 'zhou', 吴: 'wu', 林: 'lin', 黄: 'huang' };
  const first = pinyin[String(name || '')[0]] ?? 'user';
  const tail = String(workId || '').slice(-4);
  return { account: `${first}${tail}`, password: `${first.charAt(0).toUpperCase()}${first.slice(1)}@${tail}` };
}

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
const isOrphanView = computed(() => selectedDeptId.value === '__orphan__');
const selectedDeptIdLabel = computed(() =>
  isOrphanView.value ? '未匹配学院' : (departmentById.value.get(selectedDeptId.value)?.name || '')
);
/** 统一取教师实际所属学院 ID：优先 departmentId，兼容仅存名称的历史数据 */
function deptIdOf(t) {
  return t.departmentId || departmentByName.value.get(t.department)?.id || '';
}
/** 展示时优先取学院表的最新名称，学院改名后无需等待整页数据刷新 */
function deptNameOf(t) {
  return departmentById.value.get(deptIdOf(t))?.name || t.department || '-';
}
// 历史错误导入可能留下不属于任何学院的教师，单独归入“未匹配学院”便于管理员处理
const orphanTeachers = computed(() =>
  teachers.value.filter((t) => !deptIdOf(t) || !departmentById.value.has(deptIdOf(t)))
);
const deptTeachers = computed(() =>
  isOrphanView.value
    ? orphanTeachers.value
    : teachers.value.filter((t) => deptIdOf(t) === selectedDeptId.value)
);

const filtered = computed(() => {
  if (!selectedDeptId.value) return [];
  const kw = debouncedSearch.value.trim();
  return deptTeachers.value.filter(
    (t) => !kw || t.name.includes(kw) || t.workId.includes(kw)
  );
});

const validImportRows = computed(() => importedTeachers.value.filter((t) => !t.reason));

const openFilePicker = () => {
  fileInputRef.value?.click();
};

const downloadTemplate = () => {
  downloadExcelTemplate(
    '教师导入模板.xlsx',
    ['姓名', '工号', '学院', '职称', '邮箱', '电话'],
    ['李老师', 'T2023001', '计算机学院', '副教授', 'li@example.com', '13900000000'],
  );
  toast.success('模板已下载', { description: '必填：姓名、工号、学院' });
};

function parseTeacherRows(rows) {
  return rows
    .map((row, i) => {
      const name = pickCell(row, ['姓名', '教师姓名']);
      const workId = pickCell(row, ['工号', '教师工号', '账号']);
      if (!name && !workId) return null;
      const { account, password } = genAccount(name, workId);
      return {
        id: `T${Date.now()}${i}`, name, workId,
        department: pickCell(row, ['部门', '院系', '学院']),
        email: pickCell(row, ['邮箱', '邮件']),
        phone: pickCell(row, ['电话', '手机']),
        status: '正常', courses: 0, account, password, isNew: true, reason: '',
      };
    })
    .filter(Boolean);
}

function validateTeacherRow(row, deptByName) {
  if (!row.name) return '缺少姓名';
  if (!row.workId) return '缺少工号';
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
    const rows = parseTeacherRows(await readExcelRows(file)).map((row) => ({
      ...row,
      departmentId: deptByName.get(row.department)?.id || '',
      reason: validateTeacherRow(row, deptByName),
    }));
    if (!rows.length) {
      toast.error('未解析到有效教师数据，请检查文件内容');
      return;
    }
    importedTeachers.value = rows;
    importSummary.value = '';
    showImportResult.value = true;
    const invalid = rows.filter((r) => r.reason).length;
    if (invalid) {
      toast.warning(`解析完成，${rows.length - invalid} 条可导入，${invalid} 条需修正`, {
        description: '请查看下方校验结果',
      });
    } else {
      toast.success(`解析成功，共 ${rows.length} 条教师记录`);
    }
  } catch (err) {
    toast.error(errorText(err));
  } finally {
    if (fileInputRef.value) fileInputRef.value.value = '';
  }
};

const closeImportPreview = () => {
  showImportResult.value = false;
  importedTeachers.value = [];
  importSummary.value = '';
};

const confirmImport = async () => {
  const rows = validImportRows.value;
  if (!rows.length) {
    toast.error('没有通过校验的记录，请先修正学院后重新导入');
    return;
  }
  submittingImport.value = true;
  try {
    const res = await http.post('/users/import', {
      role: 'teacher',
      teachers: rows.map((t) => ({
        name: t.name, account: t.account, workId: t.workId, password: t.password,
        departmentId: t.departmentId, department: t.department,
        email: t.email, phone: t.phone,
      })),
    });
    await Promise.all([refreshAppData(true), loadDepartments()]);
    const created = res?.data?.created?.length ?? rows.length;
    const skipped = res?.data?.skipped || [];
    if (skipped.length) {
      importedTeachers.value = skipped.map((t, i) => ({
        id: `F${Date.now()}${i}`,
        name: t.name || '-',
        workId: t.workId || t.account || '-',
        department: t.department || '-',
        account: t.account || '-',
        password: '',
        reason: t.reason || '未导入',
      }));
      importSummary.value = `成功导入 ${created} 条，${skipped.length} 条未导入`;
      toast.warning(`成功导入 ${created} 条，${skipped.length} 条未导入`, { description: '请查看下方失败原因' });
    } else {
      closeImportPreview();
      toast.success('导入成功，账号密码已自动生成', { description: `共导入 ${created} 名教师` });
    }
  } catch (err) {
    toast.error(errorText(err));
  } finally {
    submittingImport.value = false;
  }
};

const resetPassword = async (name) => {
  const target = adminTeachers.find((t) => t.name === name);
  if (!target) {
    toast.error('未找到该教师账号');
    return;
  }
  try {
    await http.post(`/users/${target.id}/reset-password`, {});
    await refreshAppData();
    toast.success(`已重置 ${name} 的密码`, { description: '新密码已发送至邮箱' });
  } catch (err) {
    toast.error(errorText(err));
  }
};
</script>
