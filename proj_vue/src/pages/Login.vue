<template>
  <div class="min-h-screen bg-background flex items-center justify-center px-4">
    <!-- 登录卡片 -->
    <div class="w-full max-w-md bg-white rounded-3xl border border-border p-8 shadow-sm">
      <!-- Logo -->
      <div class="flex items-center gap-3 mb-8">
        <div class="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0">协</div>
        <span class="font-bold text-foreground text-lg leading-tight">课程小组任务协同平台</span>
      </div>

      <h2 class="text-2xl font-bold text-foreground mb-1">欢迎登录</h2>
      <p class="text-muted-foreground text-sm mb-6">请选择身份并输入账号密码</p>

      <!-- 三角色切换 -->
      <div class="flex gap-1.5 mb-5 p-1 bg-muted rounded-xl">
        <button
          v-for="(cfg, r) in roleConfig"
          :key="r"
          type="button"
          :class="[
            'flex-1 flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs font-medium transition-all',
            role === r ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          ]"
          @click="switchRole(r)"
        >
          <component :is="cfg.icon" :size="15" />
          {{ roleLabels[r] }}
        </button>
      </div>

      <!-- 角色说明 -->
      <div
        class="mb-5 px-3 py-2 rounded-xl text-xs font-medium"
        :class="role === 'admin' ? 'bg-violet-50 text-violet-700' : role === 'teacher' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'"
      >
        {{ roleTips[role] }}
      </div>

      <!-- 表单 -->
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">账号</label>
          <input
            v-model="account"
            type="text"
            :placeholder="roleConfig[role].placeholder"
            class="w-full h-11 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-foreground mb-1.5">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="请输入密码"
            class="w-full h-11 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            @keydown.enter="handleLogin"
          />
        </div>
        <div class="flex items-center justify-between text-sm">
          <label class="flex items-center gap-2 text-muted-foreground cursor-pointer">
            <input type="checkbox" class="rounded" />
            记住密码
          </label>
          <button type="button" class="text-primary hover:underline text-xs">忘记密码？</button>
        </div>
      </div>

      <button
        type="button"
        :disabled="loading"
        class="w-full h-11 mt-6 bg-primary text-primary-foreground rounded-xl font-semibold text-sm transition-colors hover:opacity-90 disabled:opacity-70"
        @click="handleLogin"
      >
        {{ loading ? '登录中...' : '立即登录' }}
      </button>

      <p class="text-center text-muted-foreground text-sm mt-4">
        还没有账号？
        <button type="button" class="text-primary hover:underline">联系管理员</button>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { GraduationCap, User, ShieldCheck } from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import { login, roleHome } from '@/services/auth';
import { hydrateAppData } from '@/data/appData';

const router = useRouter();
const role = ref('teacher');
const account = ref('');
const password = ref('');
const loading = ref(false);

const roleConfig = {
  teacher: { icon: GraduationCap, label: '教师登录', placeholder: '请输入教师工号', route: '/teacher/dashboard' },
  student: { icon: User, label: '学生登录', placeholder: '请输入学号', route: '/student/home' },
  admin: { icon: ShieldCheck, label: '管理员', placeholder: '请输入管理员账号', route: '/admin/dashboard' },
};

const roleLabels = { teacher: '教师', student: '学生', admin: '管理员' };
const roleTips = {
  teacher: '教师身份：可管理课程、小组、任务，进行课堂互动与数据分析',
  student: '学生身份：可查看课程、完成任务、参与小组协作与课堂互动',
  admin: '管理员身份：可管理所有教师和学生账号，配置系统参数',
};

const switchRole = (r) => {
  role.value = r;
  account.value = '';
  password.value = '';
};

const handleLogin = async () => {
  if (loading.value) return;
  loading.value = true;
  try {
    const res = await login(role.value, account.value.trim(), password.value);
    if (res.ok) {
      // 登录成功后同步真实后端数据，再进入工作台
      await hydrateAppData(true);
      loading.value = false;
      router.push(roleHome(role.value) || roleConfig[role.value].route);
    }
  } catch (e) {
    loading.value = false;
    toast.error(e?.message || '登录失败，请稍后重试');
  }
};
</script>
