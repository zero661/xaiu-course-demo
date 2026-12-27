<template>
  <div class="flex min-h-screen w-full bg-background">
    <!-- 桌面侧边栏 -->
    <aside class="hidden lg:flex flex-col w-60 shrink-0 sticky top-0 h-screen">
      <SidebarContent />
    </aside>

    <!-- 移动端遮罩侧边栏 -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-50 lg:hidden">
      <div class="absolute inset-0 bg-black/40" @click="sidebarOpen = false" />
      <aside class="absolute left-0 top-0 bottom-0 w-64">
        <SidebarContent />
      </aside>
    </div>

    <!-- 主内容 -->
    <div class="flex-1 min-w-0 flex flex-col">
      <div class="lg:hidden flex items-center gap-3 px-4 h-14 border-b border-border bg-white sticky top-0 z-40">
        <button type="button" class="text-foreground" @click="sidebarOpen = true">
          <Menu :size="22" />
        </button>
        <span class="font-semibold text-foreground flex-1 truncate">管理员控制台</span>
        <button type="button" class="text-muted-foreground lg:hidden" @click="sidebarOpen = false">
          <X v-if="sidebarOpen" :size="20" />
        </button>
      </div>

      <main class="flex-1 p-4 md:p-6 overflow-x-hidden">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { h, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  LayoutDashboard, Users, GraduationCap, Star, KeyRound, Settings, School,
  Menu, X, LogOut, ChevronRight,
} from 'lucide-vue-next';
import { adminInfo } from '@/data/appData';

const router = useRouter();
const route = useRoute();
const sidebarOpen = ref(false);

const navItems = [
  { icon: LayoutDashboard, label: '工作台', path: '/admin/dashboard' },
  { icon: School, label: '教务管理', path: '/admin/academic' },
  { icon: GraduationCap, label: '教师管理', path: '/admin/teachers' },
  { icon: Users, label: '学生管理', path: '/admin/students' },
  { icon: Star, label: '评教设置', path: '/admin/evaluation-settings' },
  { icon: KeyRound, label: '账号管理', path: '/admin/accounts' },
  { icon: Settings, label: '系统设置', path: '/admin/settings' },
];

const SidebarContent = () =>
  h('div', { class: 'flex flex-col h-full bg-white border-r border-border' }, [
    h('div', { class: 'px-5 py-5 border-b border-border' }, [
      h('div', { class: 'flex items-center gap-3' }, [
        h('div', { class: 'w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0' }, '管'),
        h('div', { class: 'min-w-0' }, [
          h('div', { class: 'font-bold text-foreground text-sm leading-tight truncate' }, '管理员控制台'),
          h('div', { class: 'text-xs text-muted-foreground truncate' }, '课程协同平台'),
        ]),
      ]),
    ]),
    h('nav', { class: 'flex-1 p-3 space-y-1 overflow-y-auto' },
      navItems.map(({ icon, label, path }) =>
        h('a', {
          key: path,
          href: path,
          onClick: (e) => {
            e.preventDefault();
            router.push(path);
            sidebarOpen.value = false;
          },
          class: `flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            route.path === path
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
          }`,
        }, [
          h(icon, { size: 17, class: 'shrink-0' }),
          h('span', { class: 'flex-1 truncate' }, label),
          h(ChevronRight, { size: 14, class: 'shrink-0 opacity-40' }),
        ])
      )
    ),
    h('div', { class: 'p-3 border-t border-border' }, [
      h('div', { class: 'flex items-center gap-3 px-3 py-2' }, [
        h('div', { class: 'w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0' }, adminInfo.name[0]),
        h('div', { class: 'flex-1 min-w-0' }, [
          h('div', { class: 'text-sm font-medium text-foreground truncate' }, adminInfo.name),
          h('div', { class: 'text-xs text-muted-foreground truncate' }, adminInfo.role),
        ]),
        h('button', {
          type: 'button',
          title: '退出登录',
          onClick: () => router.push('/login'),
          class: 'text-muted-foreground hover:text-foreground transition-colors shrink-0',
        }, [h(LogOut, { size: 16 })]),
      ]),
    ]),
  ]);
</script>
