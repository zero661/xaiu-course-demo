<template>
  <StudentLayout title="个人资料">
    <div class="px-4 py-4 space-y-4">
      <!-- 头像区域 -->
      <div class="bg-white rounded-2xl border border-border p-5">
        <div class="flex items-center gap-4">
          <div class="relative shrink-0">
            <img
              v-if="avatar"
              :src="avatar"
              alt="头像"
              class="w-20 h-20 rounded-full object-cover border-2 border-border"
            />
            <div
              v-else
              class="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold border-2 border-border"
            >
              {{ profile.name[0] }}
            </div>
            <button
              type="button"
              class="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center border-2 border-white shadow-sm hover:opacity-90 transition-opacity"
              @click="avatarRef?.click()"
            >
              <Camera :size="13" />
            </button>
            <input ref="avatarRef" type="file" accept="image/*" class="hidden" @change="handleAvatarChange" />
          </div>
          <div class="min-w-0">
            <div class="font-bold text-foreground text-xl">{{ profile.name }}</div>
            <div class="text-sm text-muted-foreground mt-0.5">{{ profile.role }} · {{ profile.class }}</div>
            <div class="flex items-center gap-2 mt-2">
              <span class="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                <CheckCircle :size="10" />已认证
              </span>
              <span class="text-xs text-muted-foreground">学号 {{ profile.studentId }}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          class="mt-4 w-full h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors flex items-center justify-center gap-2"
          @click="avatarRef?.click()"
        >
          <Camera :size="15" />更换头像
        </button>
      </div>

      <!-- 基本信息 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="px-4 py-3 border-b border-border">
          <span class="text-sm font-semibold text-foreground">基本信息</span>
        </div>
        <div class="divide-y divide-border">
          <div v-for="item in basicInfo" :key="item.label" class="flex items-center gap-3 px-4 py-3.5">
            <component :is="item.icon" :size="15" class="text-muted-foreground shrink-0" />
            <span class="text-sm text-muted-foreground w-14 shrink-0">{{ item.label }}</span>
            <span class="text-sm text-foreground font-medium flex-1 min-w-0 truncate">{{ item.value }}</span>
          </div>
        </div>
      </div>

      <!-- 修改密码 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <button
          type="button"
          class="w-full flex items-center justify-between px-4 py-4 hover:bg-muted/30 transition-colors"
          @click="showPwdPanel = !showPwdPanel"
        >
          <div class="flex items-center gap-3">
            <Lock :size="16" class="text-muted-foreground" />
            <span class="text-sm font-semibold text-foreground">修改密码</span>
          </div>
          <span class="text-xs text-primary">{{ showPwdPanel ? '收起' : '展开' }}</span>
        </button>

        <div v-if="showPwdPanel" class="px-4 pb-4 space-y-3 border-t border-border pt-4">
          <!-- 当前密码 -->
          <div>
            <label class="block text-xs font-medium text-muted-foreground mb-1.5">当前密码</label>
            <div class="relative">
              <input
                v-model="oldPwd"
                :type="showOld ? 'text' : 'password'"
                placeholder="请输入当前密码"
                :class="[inputCls, 'pr-10']"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                @click="showOld = !showOld"
              >
                <EyeOff v-if="showOld" :size="15" />
                <Eye v-else :size="15" />
              </button>
            </div>
          </div>

          <!-- 新密码 -->
          <div>
            <label class="block text-xs font-medium text-muted-foreground mb-1.5">新密码（至少8位）</label>
            <div class="relative">
              <input
                v-model="newPwd"
                :type="showNew ? 'text' : 'password'"
                placeholder="请输入新密码"
                :class="[inputCls, 'pr-10']"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                @click="showNew = !showNew"
              >
                <EyeOff v-if="showNew" :size="15" />
                <Eye v-else :size="15" />
              </button>
            </div>
            <div v-if="newPwd" class="mt-1.5 flex items-center gap-2">
              <div class="flex gap-1 flex-1">
                <div
                  v-for="i in 4"
                  :key="i"
                  class="h-1 flex-1 rounded-full transition-colors"
                  :class="i <= strength ? strengthColor : 'bg-muted'"
                />
              </div>
              <span class="text-xs text-muted-foreground">{{ strengthLabel }}</span>
            </div>
          </div>

          <!-- 确认密码 -->
          <div>
            <label class="block text-xs font-medium text-muted-foreground mb-1.5">确认新密码</label>
            <div class="relative">
              <input
                v-model="confirmPwd"
                :type="showConfirm ? 'text' : 'password'"
                placeholder="再次输入新密码"
                :class="[inputCls, 'pr-10', confirmPwd && confirmPwd !== newPwd ? 'border-red-400 focus:border-red-400' : '']"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                @click="showConfirm = !showConfirm"
              >
                <EyeOff v-if="showConfirm" :size="15" />
                <Eye v-else :size="15" />
              </button>
            </div>
            <p v-if="confirmPwd && confirmPwd !== newPwd" class="text-xs text-red-500 mt-1">两次密码不一致</p>
          </div>

          <button
            type="button"
            class="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
            @click="handleChangePwd"
          >
            确认修改密码
          </button>
        </div>
      </div>

      <!-- 退出登录 -->
      <div class="bg-white rounded-2xl border border-border p-5">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm font-medium text-foreground">退出登录</div>
            <div class="text-xs text-muted-foreground mt-0.5">退出后需重新登录才能使用</div>
          </div>
          <button
            type="button"
            class="flex items-center gap-2 h-10 px-4 border border-red-200 text-red-600 bg-red-50 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
            @click="handleLogout"
          >
            <LogOut :size="15" />退出登录
          </button>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import StudentLayout from '@/components/layouts/StudentLayout.vue';
import { currentStudentProfile, refreshAppData } from '@/data/appData';
import http, { USER_KEY } from '@/services/http';
import { authState } from '@/services/auth';
import { Camera, Lock, User, Mail, Phone, School, Eye, EyeOff, CheckCircle, LogOut } from 'lucide-vue-next';
import { toast } from 'vue-sonner';

const router = useRouter();
const profile = currentStudentProfile;

// ── 头像 ──
const avatar = ref(profile.avatar || '');
const avatarRef = ref(null);
const handleAvatarChange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast.error('图片不能超过 5MB'); return; }
  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result || '');
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    await http.put('/users/profile', { avatar: dataUrl });
    await refreshAppData();
    avatar.value = dataUrl;
    profile.avatar = dataUrl;
    if (authState.user) {
      authState.user = { ...authState.user, avatar: dataUrl };
      localStorage.setItem(USER_KEY, JSON.stringify(authState.user));
    }
    toast.success('头像已更新');
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || '操作失败');
  }
};

// ── 修改密码 ──
const showPwdPanel = ref(false);
const oldPwd = ref('');
const newPwd = ref('');
const confirmPwd = ref('');
const showOld = ref(false);
const showNew = ref(false);
const showConfirm = ref(false);

const pwdStrength = (pwd) => {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^a-zA-Z0-9]/.test(pwd)) score++;
  return score;
};
const strength = computed(() => pwdStrength(newPwd.value));
const strengthLabel = computed(() => ['', '弱', '中', '强', '很强'][strength.value]);
const strengthColor = computed(() => ['', 'bg-red-400', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500'][strength.value]);

const handleChangePwd = async () => {
  if (!oldPwd.value.trim()) { toast.error('请输入当前密码'); return; }
  if (newPwd.value.length < 8) { toast.error('新密码不少于8位'); return; }
  if (newPwd.value !== confirmPwd.value) { toast.error('两次密码不一致'); return; }
  try {
    await http.put('/auth/password', { oldPassword: oldPwd.value, newPassword: newPwd.value });
    toast.success('密码修改成功', { description: '请使用新密码登录' });
    oldPwd.value = ''; newPwd.value = ''; confirmPwd.value = '';
    showPwdPanel.value = false;
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

const inputCls = 'w-full h-11 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

const basicInfo = [
  { icon: User, label: '姓名', value: profile.name },
  { icon: Mail, label: '邮箱', value: profile.email },
  { icon: Phone, label: '手机', value: profile.phone },
  { icon: School, label: '学院', value: profile.department },
];

const handleLogout = () => {
  toast.success('已退出登录');
  router.push('/login');
};
</script>
