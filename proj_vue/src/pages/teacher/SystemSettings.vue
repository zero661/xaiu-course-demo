<template>
  <TeacherLayout>
    <div class="space-y-5">
      <div>
        <h1 class="text-2xl font-bold text-foreground">系统设置</h1>
        <p class="text-muted-foreground text-sm mt-1">配置平台参数与规则</p>
      </div>

      <div class="flex gap-5">
        <!-- 左侧菜单 -->
        <div class="w-48 shrink-0 bg-white rounded-2xl border border-border p-2 h-fit">
          <button
            v-for="m in menus"
            :key="m.key"
            type="button"
            class="w-full flex items-center gap-3 h-11 px-3 rounded-xl text-sm transition-colors"
            :class="activeMenu === m.key ? 'bg-primary text-primary-foreground font-semibold' : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
            @click="activeMenu = m.key"
          >
            <component :is="m.icon" :size="16" />
            {{ m.label }}
          </button>
        </div>

        <!-- 右侧配置区 -->
        <div class="flex-1 min-w-0 bg-white rounded-2xl border border-border p-6">
          <div v-if="activeMenu === 'basic'" class="space-y-5">
            <h3 class="font-semibold text-foreground text-base">基础设置</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">平台名称</label>
                <input
                  type="text"
                  :value="basic.platformName"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="setBasic('platformName', $event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">最大小组人数</label>
                <input
                  type="number"
                  :value="basic.maxGroupSize"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="setBasicNumber('maxGroupSize', $event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">最小小组人数</label>
                <input
                  type="number"
                  :value="basic.minGroupSize"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="setBasicNumber('minGroupSize', $event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">允许自由组队</label>
                <div class="flex items-center gap-3 h-10">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="basic.allowSelfGroup"
                      class="w-4 h-4 rounded"
                      @change="setBasic('allowSelfGroup', $event.target.checked)"
                    />
                    <span class="text-sm text-muted-foreground">开启</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div v-if="activeMenu === 'scoring'" class="space-y-5">
            <h3 class="font-semibold text-foreground text-base">评分规则</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div v-for="f in scoringFields" :key="f.key">
                <label class="block text-sm font-medium text-foreground mb-1.5">{{ f.label }}</label>
                <input
                  type="number"
                  :value="scoring[f.key]"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="setScoringNumber(f.key, $event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">匿名互评</label>
                <label class="flex items-center gap-2 h-10 cursor-pointer">
                  <input
                    type="checkbox"
                    :checked="scoring.anonymousReview"
                    class="w-4 h-4 rounded"
                    @change="setScoring('anonymousReview', $event.target.checked)"
                  />
                  <span class="text-sm text-muted-foreground">启用匿名模式</span>
                </label>
              </div>
            </div>
            <div class="p-3 rounded-xl bg-muted/50 text-xs text-muted-foreground">
              提示：三项权重之和须为 100%，当前为 {{ scoring.taskWeight + scoring.peerReviewWeight + scoring.classInteractionWeight }}%
            </div>
          </div>

          <div v-if="activeMenu === 'notice'" class="space-y-5">
            <h3 class="font-semibold text-foreground text-base">公告管理</h3>
            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">发布公告</label>
              <input
                type="text"
                placeholder="公告标题"
                class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors mb-3"
              />
              <textarea
                placeholder="公告内容"
                rows="4"
                class="w-full px-3 py-2 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors resize-none"
              />
            </div>
          </div>

          <div v-if="activeMenu === 'security'" class="space-y-5">
            <h3 class="font-semibold text-foreground text-base">安全设置</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">会话超时（分钟）</label>
                <input
                  type="number"
                  :value="security.sessionTimeout"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="setSecurityNumber('sessionTimeout', $event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">最大登录尝试次数</label>
                <input
                  type="number"
                  :value="security.maxLoginAttempts"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="setSecurityNumber('maxLoginAttempts', $event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">邮箱验证</label>
                <label class="flex items-center gap-2 h-10 cursor-pointer">
                  <input
                    type="checkbox"
                    :checked="security.requireEmailVerify"
                    class="w-4 h-4 rounded"
                    @change="setSecurity('requireEmailVerify', $event.target.checked)"
                  />
                  <span class="text-sm text-muted-foreground">注册时要求邮箱验证</span>
                </label>
              </div>
            </div>
          </div>

          <div class="mt-6 pt-5 border-t border-border">
            <button
              type="button"
              class="flex items-center gap-2 h-10 px-6 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
              @click="handleSave"
            >
              <Save :size="16" />
              保存设置
            </button>
          </div>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { ref } from 'vue';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import { systemSettings, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { Settings, Shield, Bell, Lock, Save } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const menus = [
  { key: 'basic', label: '基础设置', icon: Settings },
  { key: 'scoring', label: '评分规则', icon: Shield },
  { key: 'notice', label: '公告管理', icon: Bell },
  { key: 'security', label: '安全设置', icon: Lock },
];

const scoringFields = [
  { label: '任务完成权重 (%)', key: 'taskWeight' },
  { label: '互评权重 (%)', key: 'peerReviewWeight' },
  { label: '课堂互动权重 (%)', key: 'classInteractionWeight' },
];

const activeMenu = ref('basic');
const basic = ref({ ...systemSettings.basic });
const scoring = ref({ ...systemSettings.scoring });
const security = ref({ ...systemSettings.security });

const setBasic = (key, value) => {
  basic.value = { ...basic.value, [key]: value };
};

const setBasicNumber = (key, value) => {
  basic.value = { ...basic.value, [key]: Number(value) };
};

const setScoring = (key, value) => {
  scoring.value = { ...scoring.value, [key]: value };
};

const setScoringNumber = (key, value) => {
  scoring.value = { ...scoring.value, [key]: Number(value) };
};

const setSecurity = (key, value) => {
  security.value = { ...security.value, [key]: value };
};

const setSecurityNumber = (key, value) => {
  security.value = { ...security.value, [key]: Number(value) };
};

const handleSave = async () => {
  try {
    if (activeMenu.value === 'basic') {
      await http.put('/system/settings/basic', {
        value: {
          systemName: basic.value.platformName,
          schoolName: basic.value.schoolName || '',
          semester: basic.value.semester || '',
          maxGroupSize: Number(basic.value.maxGroupSize),
          minGroupSize: Number(basic.value.minGroupSize),
          allowSelfGroup: Boolean(basic.value.allowSelfGroup),
        },
      });
      await refreshAppData();
      basic.value = {
        ...basic.value,
        platformName: systemSettings.basic.platformName || basic.value.platformName,
      };
    } else if (activeMenu.value === 'scoring') {
      await http.put('/system/settings/scoring', { value: { ...scoring.value } });
      await refreshAppData();
      scoring.value = { ...systemSettings.scoring, ...scoring.value };
    } else if (activeMenu.value === 'security') {
      await http.put('/system/settings/security', { value: { ...security.value } });
      await refreshAppData();
      security.value = { ...systemSettings.security, ...security.value };
    }
    toast.success('设置已保存');
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};
</script>
