# React(TSX) → Vue3(JS) 迁移规范（内部使用）

本文件用于约束 proj_ts → proj_vue 的逐页迁移，**目标是页面视觉与交互 100% 一致**。

## 基本要求

1. 源文件：`d:/0_webProj/vue/project-2026-11-16/proj_ts/src/...`；目标文件：`d:/0_webProj/vue/project-2026-11-16/proj_vue/src/...`（同名 `.vue`）。
2. 使用 Vue 3 `<script setup>` + JavaScript（禁止 TS 语法）。
3. **不要改设计**：所有 `className`、文本、结构、间距、颜色、图标、交互逻辑必须原样保留。
4. 不允许占位符 / TODO / 简化实现；每个页面必须完整可运行。
5. 不新增第三方依赖。可用依赖：vue、vue-router、lucide-vue-next、echarts、vue-sonner、axios、clsx、tailwind-merge。
6. 所有 `<img>`/`<a>` 保持原样；没有真实图片时沿用原代码的占位逻辑。

## 语法映射

| React | Vue |
| --- | --- |
| `const [x, setX] = useState(v)` | `const x = ref(v)`；模板自动解包，脚本里用 `x.value` |
| `useNavigate()` / `navigate(p)` | `const router = useRouter()` / `router.push(p)` |
| `navigate(-1)` | `router.back()` |
| `useParams()` | `const route = useRoute()`；`route.params.id` |
| `useLocation()` | `useRoute()` |
| `<Link to>` / `<NavLink>` | `<router-link :to>` / 普通元素 + `@click` |
| `useEffect(() => {...}, [])` | `onMounted(() => {...})` |
| `useEffect(..., [deps])` | `watch(() => deps, ...)` |
| `useRef<HTMLInputElement>(null)` | `const fileRef = ref(null)`；`ref="fileRef"`；脚本用 `fileRef.value` |
| `onClick={fn}` | `@click="fn"` |
| `onChange={(e)=>...}` | `@change="..."`，事件用 `$event.target.value` |
| `onKeyDown={(e)=>...}` | `@keydown="..."` |
| `className="..."` | `class="..."` |
| 模板字符串 class | `:class="条件 ? 'a' : 'b'"` |
| `{cond && <X/>}` | `<X v-if="cond" />` |
| `{cond ? <A/> : <B/>}` | `<A v-if="cond"/><B v-else/>` |
| `list.map(item => <div key={item.id}>)` | `<div v-for="item in list" :key="item.id">` |
| `.map((e) => { const Icon = e.icon; return <Icon size={18}/> })` | `<component :is="e.icon" :size="18" />` |
| `style={{ fontSize: 12 }}` | `:style="{ fontSize: '12px' }"` |
| `dangerouslySetInnerHTML={{__html: x}}` | `v-html="x"` |
| `<input value={x} onChange>` | `<input v-model="x">` |
| `checked={x}` + onChange | `v-model="x"`（checkbox） |
| `disabled={x}` | `:disabled="x"` |
| `title="x"` | 同上 |
| `React.Fragment` | `<template>` 根内多个元素或直接并列 |
| `type Foo = {...}` | 删除类型定义 |
| `: Type`、`as Type`、泛型 | 删除 |

图标：`lucide-react` → `lucide-vue-next`，用法 `<IconName :size="18" class="text-primary" />`。
`className` 属性在 Vue 组件上写 `class`。

Toast：`import { toast } from 'sonner'` → `import { toast } from 'vue-sonner'`，API 相同。

布局：
```js
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
```
模板中用 `<TeacherLayout> ... </TeacherLayout>`（默认插槽即 children）。
`StudentLayout` 支持 `title`、`show-back` 属性（React 的 `showBack` → `:show-back="true"` 或 `show-back`）。

## 图标组件在数据里

原代码常见：
```tsx
const quickEntries = [{ icon: BookOpen, ... }];
...
const Icon = e.icon; <Icon size={18} />
```
Vue 写法：数据里保留组件对象，模板 `<component :is="e.icon" :size="18" />`。

## 图表（recharts → ECharts）

统一使用：
```vue
<BaseChart :option="option" :height="200" />
```
```js
import BaseChart from '@/components/charts/BaseChart.vue';
import { COLORS, areaOption, barOption, lineOption, pieOption, radarOption, scatterOption } from '@/lib/charts';
```

对照：
- `<AreaChart>` + `<Area dataKey="完成数" stroke=... fill=...>` → `areaOption({ categories, series:[{name:'完成数', data, color, showArea:true}] })`
- `<BarChart>` + `<Bar>` → `barOption({ categories, series:[{name, data, color}], yMax })`
- `<LineChart>` + `<Line>` → `lineOption(...)`
- `<PieChart>` → `pieOption({ data:[{name,value,itemStyle:{color}}] })`
- `<RadarChart>` → `radarOption({ indicators:[{name,max}], series:[{name,data,color}] })`
- `<Tooltip>`/`<Legend>`/`<CartesianGrid>`/`<XAxis>`/`<YAxis>`/`<ResponsiveContainer>` 全部删除，由 BaseChart 内置。
- 颜色使用 `COLORS.primary`(深蓝) `COLORS.green` `COLORS.amber` `COLORS.blue` `COLORS.violet` `COLORS.red`。
- 高度：原 `height={200}` → `:height="200"`；未指定时默认 220。

## 特殊注意

- React 条件样式模板字符串里若有多层三元，Vue 用数组或三元都可，保证 class 完全等价。
- `key={index}` → `:key="index"`。
- 受控 textarea：`v-model`。
- 文件上传：`<input ref="fileRef" type="file" class="hidden" @change="handleFile" />`，触发用 `fileRef.value?.click()`。
- `useMockWebSocket` → `useRealtime`：
  ```js
  import { useRealtime } from '@/composables/useRealtime';
  const { connected, send } = useRealtime({ role: 'teacher' /* 或 student */, onMessage: (msg) => {...} });
  ```
  `send(msg)` 与原来 `sendMessage(msg)` 等价。
- 所有从 `@/data/mockData` 的导入保持同名（mockData 已是 JS）。
- 页面顶部若有 `PageMeta` 之类组件，本项目用路由 title，忽略即可（不要引入）。
- `localStorage`、`setTimeout` 等原样保留。
- 不要包裹多余的 div，根元素与原页面根元素一致。

## 验收

- 文件能被 Vite 编译（无 TS 语法、无未定义变量、无未闭合标签）。
- 与原页面逐块对照：标题、卡片、按钮、表格、列表、弹窗、空状态、颜色 class 全部一致。
