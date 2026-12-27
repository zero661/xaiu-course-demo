<template>
  <AdminLayout>
    <div class="space-y-5">
      <div>
        <h1 class="text-2xl font-bold text-foreground">账号管理</h1>
        <p class="text-muted-foreground text-sm mt-1">管理教师与学生账号</p>
      </div>

      <div class="bg-white rounded-2xl border border-border p-4 flex flex-col md:flex-row gap-3">
        <div class="relative flex-1 max-w-sm">
          <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            v-model="search"
            type="text"
            placeholder="搜索姓名或账号..."
            class="w-full h-9 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
          />
        </div>
        <div class="flex gap-2">
          <button
            v-for="r in roles"
            :key="r"
            type="button"
            class="h-9 px-4 rounded-xl text-sm font-medium transition-colors"
            :class="roleFilter === r ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:bg-muted/50'"
            @click="roleFilter = r"
          >
            {{ r }}
          </button>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs font-medium text-muted-foreground shrink-0">学院</span>
          <select
            v-model="selectedDeptId"
            class="h-9 min-w-[170px] px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary cursor-pointer"
          >
            <option value="">全部学院</option>
            <option v-for="d in departmentList" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
        </div>
      </div>

      <div v-if="needDeptFirst" class="bg-white rounded-2xl border border-border p-12 text-center">
        <div class="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
          <Building2 :size="22" class="text-muted-foreground" />
        </div>
        <p class="text-sm font-medium text-foreground">请先选择学院</p>
        <p class="text-xs text-muted-foreground mt-1">学生账号按学院筛选后展示，避免一次性加载全部学生</p>
      </div>

      <div v-else class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[600px]">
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
              <tr v-for="a in filtered" :key="a.id" class="hover:bg-muted/30 transition-colors">
                <td class="px-4 h-14">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">{{ a.name[0] }}</div>
                    <span class="text-sm font-medium text-foreground whitespace-nowrap">{{ a.name }}</span>
                  </div>
                </td>
                <td class="px-4 h-14 font-mono text-sm text-foreground whitespace-nowrap">{{ a.account }}</td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-sm text-foreground">
                      {{ visiblePwds.has(a.id) ? a.password : '••••••••' }}
                    </span>
                    <button type="button" class="text-muted-foreground hover:text-foreground transition-colors" @click="togglePwd(a.id)">
                      <EyeOff v-if="visiblePwds.has(a.id)" :size="14" />
                      <Eye v-else :size="14" />
                    </button>
                  </div>
                </td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <span
                    class="text-xs px-2.5 py-1 rounded-full font-medium"
                    :class="a.role === '教师' ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-blue-700'"
                  >
                    {{ a.role }}
                  </span>
                </td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <span
                    class="text-xs px-2.5 py-1 rounded-full font-medium"
                    :class="a.status === '正常' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'"
                  >{{ a.status }}</span>
                </td>
                <td class="px-4 h-14 whitespace-nowrap">
                  <button type="button" class="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors" @click="resetPwd(a.name)">
                    <RotateCcw :size="14" />
                    重置密码
                  </button>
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
import { adminTeachers, adminStudents, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { useDebounce } from '@/composables/useDebounce';
import { Search, RotateCcw, Eye, EyeOff, Building2 } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const tableHeaders = ['姓名', '账号', '密码', '角色', '状态', '操作'];
const roles = ['全部', '教师', '学生'];

const errorText = (e) => e?.response?.data?.message || e?.message || '操作失败';

const allAccounts = computed(() => [
  ...adminTeachers.map((t) => ({
    id: t.id, name: t.name, account: t.account, password: t.password, role: '教师', status: t.status,
    departmentId: t.departmentId || '', department: t.department || '',
  })),
  ...adminStudents.map((s) => ({
    id: s.id, name: s.name, account: s.account, password: s.password, role: '学生', status: s.status,
    departmentId: s.departmentId || '', department: s.department || '',
  })),
]);

const search = ref('');
const debouncedSearch = useDebounce(search, 250);
const roleFilter = ref('全部');
const visiblePwds = ref(new Set());
const departmentList = ref([]);
const selectedDeptId = ref('');

const loadDepartments = async () => {
  try {
    const res = await http.get('/departments');
    departmentList.value = res?.data || [];
  } catch {
    departmentList.value = [];
  }
};
onMounted(loadDepartments);

// 学生账号必须先按学院筛选，避免一次性渲染全部学生
const needDeptFirst = computed(() => roleFilter.value === '学生' && !selectedDeptId.value);
const departmentByName = computed(() => new Map(departmentList.value.map((d) => [d.name, d])));
function accountDeptId(a) {
  return a.departmentId || departmentByName.value.get(a.department)?.id || '';
}

const filtered = computed(() => {
  if (needDeptFirst.value) return [];
  return allAccounts.value.filter((a) => {
    const matchRole = roleFilter.value === '全部' || a.role === roleFilter.value;
    const matchDept = !selectedDeptId.value || accountDeptId(a) === selectedDeptId.value;
    const matchSearch = a.name.includes(debouncedSearch.value) || a.account.includes(debouncedSearch.value);
    return matchRole && matchDept && matchSearch;
  });
});

const togglePwd = (id) => {
  const next = new Set(visiblePwds.value);
  if (next.has(id)) next.delete(id); else next.add(id);
  visiblePwds.value = next;
};

const refreshAccounts = async () => {
  try {
    await refreshAppData();
    toast.success('账号列表已刷新');
  } catch (err) {
    toast.error(errorText(err));
  }
};

const resetPwd = async (name) => {
  const target = allAccounts.value.find((a) => a.name === name);
  if (!target) {
    toast.error('未找到该账号');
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

const toggleStatus = async (account) => {
  const status = account.status === '正常' ? '停用' : '启用';
  try {
    await http.patch(`/users/${account.id}/status`, { status });
    await refreshAppData();
    toast.success(`已${status} ${account.name}`);
  } catch (err) {
    toast.error(errorText(err));
  }
};

const removeAccount = async (account) => {
  try {
    await http.delete(`/users/${account.id}`);
    await refreshAppData();
    toast.success(`已删除账号 ${account.account}`);
  } catch (err) {
    toast.error(errorText(err));
  }
};
</script>
