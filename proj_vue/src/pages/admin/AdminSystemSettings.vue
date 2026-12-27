<template>
  <AdminLayout>
    <div class="space-y-5">
      <div>
        <h1 class="text-2xl font-bold text-foreground">系统设置</h1>
        <p class="text-muted-foreground text-sm mt-1">平台全局配置管理</p>
      </div>

      <div class="flex flex-col md:flex-row gap-5">
        <!-- 左侧菜单 -->
        <div class="md:w-44 shrink-0">
          <div class="bg-white rounded-2xl border border-border p-2 space-y-1">
            <button
              v-for="(item, i) in menuItems"
              :key="item"
              type="button"
              class="w-full text-left px-3 h-10 rounded-xl text-sm font-medium transition-colors"
              :class="active === i ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'"
              @click="active = i"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <!-- 右侧内容 -->
        <div class="flex-1 min-w-0">
          <div v-if="active === 0" class="bg-white rounded-2xl border border-border p-5 space-y-4">
            <h3 class="font-semibold text-foreground">基础设置</h3>
            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">平台名称</label>
              <input
                v-model="basic.platformName"
                type="text"
                class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">最大小组人数</label>
                <input
                  :value="basic.maxGroup"
                  type="number"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="basic.maxGroup = Number($event.target.value)"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">最小小组人数</label>
                <input
                  :value="basic.minGroup"
                  type="number"
                  class="w-full h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                  @input="basic.minGroup = Number($event.target.value)"
                />
              </div>
            </div>
            <label class="flex items-center gap-2 cursor-pointer text-sm text-foreground">
              <input v-model="basic.allowSelf" type="checkbox" class="rounded" />
              允许学生自主分组
            </label>
            <button type="button" class="flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity" @click="saveBasic">
              <Save :size="15" />保存
            </button>
          </div>

          <div v-if="active === 1" class="bg-white rounded-2xl border border-border p-5 space-y-4">
            <h3 class="font-semibold text-foreground">安全设置</h3>
            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">会话超时（分钟）</label>
              <input
                :value="security.sessionTimeout"
                type="number"
                class="w-full max-w-xs h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                @input="security.sessionTimeout = Number($event.target.value)"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">最大登录失败次数</label>
              <input
                :value="security.maxAttempts"
                type="number"
                class="w-full max-w-xs h-10 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
                @input="security.maxAttempts = Number($event.target.value)"
              />
            </div>
            <label class="flex items-center gap-2 cursor-pointer text-sm text-foreground">
              <input v-model="security.requireEmail" type="checkbox" class="rounded" />
              注册需验证邮箱
            </label>
            <button type="button" class="flex items-center gap-2 h-10 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity" @click="saveSecurity">
              <Save :size="15" />保存
            </button>
          </div>

          <div v-if="active === 2" class="bg-white rounded-2xl border border-border p-5">
            <h3 class="font-semibold text-foreground mb-4">权限管理</h3>
            <div class="space-y-3">
              <div v-for="g in permissionGroups" :key="g.role" class="p-4 rounded-xl border border-border">
                <div class="font-medium text-foreground mb-2 text-sm">{{ g.role }}</div>
                <div class="flex flex-wrap gap-2">
                  <span v-for="p in g.perms" :key="p" class="text-xs px-2.5 py-1 bg-muted text-muted-foreground rounded-full">{{ p }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref } from 'vue';
import AdminLayout from '@/components/layouts/AdminLayout.vue';
import { systemSettings, refreshAppData } from '@/data/appData';
import http from '@/services/http';
import { Save } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const menuItems = ['基础设置', '安全设置', '权限管理'];

const permissionGroups = [
  { role: '超级管理员', perms: ['用户管理', '课程管理', '系统配置', '数据导出', '评教设置'] },
  { role: '教师', perms: ['课程创建', '小组管理', '任务发布', '课堂互动', '数据查看'] },
  { role: '学生', perms: ['课程参与', '任务提交', '互评', '互动抢答'] },
];

const active = ref(0);
const basic = ref({
  platformName: systemSettings.basic.platformName,
  maxGroup: systemSettings.basic.maxGroupSize ?? 8,
  minGroup: systemSettings.basic.minGroupSize ?? 3,
  allowSelf: systemSettings.basic.allowSelfGroup ?? true,
});
const security = ref({
  sessionTimeout: systemSettings.security.sessionTimeout ?? 30,
  maxAttempts: systemSettings.security.maxLoginAttempts ?? 5,
  requireEmail: systemSettings.security.requireEmailVerify ?? false,
});

const errorText = (e) => e?.response?.data?.message || e?.message || '操作失败';

const saveBasic = async () => {
  try {
    const value = {
      platformName: basic.value.platformName,
      systemName: basic.value.platformName,
      maxGroupSize: basic.value.maxGroup,
      minGroupSize: basic.value.minGroup,
      allowSelfGroup: basic.value.allowSelf,
    };
    await http.put('/system/settings/basic', { value });
    await refreshAppData();
    basic.value.platformName = systemSettings.basic.platformName || basic.value.platformName;
    toast.success('基础设置已保存');
  } catch (err) {
    toast.error(errorText(err));
  }
};

const saveSecurity = async () => {
  try {
    const value = {
      sessionTimeout: security.value.sessionTimeout,
      maxLoginAttempts: security.value.maxAttempts,
      requireEmailVerify: security.value.requireEmail,
    };
    await http.put('/system/settings/security', { value });
    await refreshAppData();
    Object.assign(systemSettings.security, value);
    toast.success('安全设置已保存');
  } catch (err) {
    toast.error(errorText(err));
  }
};

const downloadBackup = async () => {
  try {
    const blob = await http.get('/system/backup', { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('数据备份已下载');
  } catch (err) {
    toast.error(errorText(err));
  }
};
</script>
