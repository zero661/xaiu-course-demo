<template>
  <AdminLayout>
    <div class="space-y-5 max-w-3xl">
      <div>
        <h1 class="text-2xl font-bold text-foreground">评教设置</h1>
        <p class="text-muted-foreground text-sm mt-1">配置评教指标、权重与评教周期</p>
      </div>

      <!-- 评教周期 -->
      <div class="bg-white rounded-2xl border border-border p-5 space-y-4">
        <h3 class="font-semibold text-foreground">评教周期</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="f in periodFields" :key="f.key">
            <label class="block text-sm font-medium text-foreground mb-1.5">{{ f.label }}</label>
            <input
              :type="f.type"
              :value="period[f.key]"
              class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
              @input="period[f.key] = $event.target.value"
            />
          </div>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 cursor-pointer text-sm text-foreground">
            <input v-model="period.anonymousOnly" type="checkbox" class="rounded" />
            仅匿名评教
          </label>
          <label class="flex items-center gap-2 cursor-pointer text-sm text-foreground">
            <input v-model="period.isActive" type="checkbox" class="rounded" />
            立即启用
          </label>
        </div>
      </div>

      <!-- 评教指标 -->
      <div class="bg-white rounded-2xl border border-border p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-foreground">评教指标</h3>
          <span class="text-sm font-semibold" :class="totalWeight === 100 ? 'text-emerald-600' : 'text-amber-600'">
            权重合计: {{ totalWeight }}%
          </span>
        </div>

        <div class="space-y-3">
          <div v-for="c in criteria" :key="c.id" class="flex items-start gap-3 p-4 rounded-xl border border-border">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-medium text-foreground text-sm">{{ c.name }}</span>
                <span class="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full font-semibold">{{ c.weight }}%</span>
              </div>
              <div class="text-xs text-muted-foreground mt-1">{{ c.description }}</div>
              <div class="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div class="h-full bg-primary rounded-full" :style="{ width: `${c.weight}%` }" />
              </div>
            </div>
            <button type="button" class="text-muted-foreground hover:text-red-500 transition-colors shrink-0 mt-0.5" @click="removeCriterion(c.id)">
              <Trash2 :size="15" />
            </button>
          </div>
        </div>

        <!-- 添加新指标 -->
        <div class="border-t border-border pt-4 space-y-3">
          <div class="text-sm font-medium text-foreground">添加指标</div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              v-model="newCritName"
              type="text"
              placeholder="指标名称"
              class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
            <div class="flex items-center gap-2">
              <input
                :value="newCritWeight"
                type="number"
                :min="1"
                :max="100"
                class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                @input="newCritWeight = Number($event.target.value)"
              />
              <span class="text-sm text-muted-foreground shrink-0">%</span>
            </div>
            <input
              v-model="newCritDesc"
              type="text"
              placeholder="描述（可选）"
              class="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
          <button type="button" class="flex items-center gap-2 h-9 px-4 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors" @click="addCriterion">
            <Plus :size="15" />
            添加
          </button>
        </div>
      </div>

      <button type="button" class="flex items-center gap-2 h-11 px-6 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity" @click="save">
        <Save :size="16" />
        保存设置
      </button>
    </div>
  </AdminLayout>
</template>

<script setup>
import { computed, ref } from 'vue';
import AdminLayout from '@/components/layouts/AdminLayout.vue';
import { adminEvalCriteria, evalPeriodConfig, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { Plus, Trash2, Save } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const periodFields = [
  { label: '开始日期', key: 'startDate', type: 'date' },
  { label: '结束日期', key: 'endDate', type: 'date' },
];

const errorText = (e) => e?.response?.data?.message || e?.message || '操作失败';

const criteria = computed(() => adminEvalCriteria.map((c) => ({ ...c })));
const period = ref({ ...evalPeriodConfig });
const newCritName = ref('');
const newCritWeight = ref(10);
const newCritDesc = ref('');

const complaints = ref([]);

const totalWeight = computed(() => criteria.value.reduce((s, c) => s + c.weight, 0));

const addCriterion = async () => {
  if (!newCritName.value.trim()) { toast.error('请填写指标名称'); return; }
  if (totalWeight.value + newCritWeight.value > 100) { toast.error('权重总和不能超过100%'); return; }
  try {
    await http.post('/evaluations/criteria', {
      name: newCritName.value.trim(),
      weight: newCritWeight.value,
      description: newCritDesc.value.trim(),
    });
    await refreshAppData();
    newCritName.value = '';
    newCritWeight.value = 10;
    newCritDesc.value = '';
    toast.success('指标已添加');
  } catch (err) {
    toast.error(errorText(err));
  }
};

const removeCriterion = async (id) => {
  try {
    await http.delete(`/evaluations/criteria/${id}`);
    await refreshAppData();
    toast.success('指标已删除');
  } catch (err) {
    toast.error(errorText(err));
  }
};

const loadComplaints = async () => {
  try {
    const res = await http.get('/evaluations/complaints');
    complaints.value = res?.data || [];
  } catch (err) {
    toast.error(errorText(err));
  }
};

const handleComplaint = async (id, status, reply) => {
  try {
    await http.patch(`/evaluations/complaints/${id}`, { status, reply });
    await loadComplaints();
    toast.success('处理结果已保存');
  } catch (err) {
    toast.error(errorText(err));
  }
};

const save = async () => {
  try {
    const payload = {
      startDate: period.value.startDate,
      endDate: period.value.endDate,
      isActive: Boolean(period.value.isActive),
      anonymousOnly: Boolean(period.value.anonymousOnly),
    };
    if (period.value.id) await http.put(`/evaluations/periods/${period.value.id}`, payload);
    else await http.post('/evaluations/periods', payload);
    await refreshAppData();
    period.value = { ...evalPeriodConfig };
    toast.success('评教设置已保存');
  } catch (err) {
    toast.error(errorText(err));
  }
};
</script>
