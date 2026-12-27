<template>
  <div class="space-y-4">
    <!-- 提交结果（即"预览"：查看自己提交的内容与批阅状态） -->
    <div class="bg-white rounded-2xl border border-border overflow-hidden">
      <div class="px-4 py-3 border-b border-border flex items-center gap-2">
        <CheckCircle2 :size="15" class="text-emerald-500" />
        <span class="text-sm font-semibold text-foreground">我的提交</span>
        <span class="text-xs px-2 py-0.5 rounded-full font-medium ml-auto" :class="statusCls">{{ submission.status }}</span>
      </div>

      <div class="px-4 py-3 space-y-3">
        <div class="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
          <Clock :size="12" />提交时间：{{ submission.time || '-' }}
          <span v-if="submission.score != null" class="ml-2 text-foreground font-medium">得分：{{ submission.score }}</span>
        </div>

        <!-- 代码内容：高亮只读展示 -->
        <div v-if="kind === 'code'" class="rounded-xl border border-border bg-slate-900">
          <pre class="p-3 text-xs font-mono leading-relaxed text-slate-200 overflow-auto max-h-[420px] whitespace-pre-wrap break-all m-0"><code v-html="highlighted || '<span class=&quot;text-slate-500&quot;>（无代码内容）</span>'" /></pre>
        </div>
        <!-- 文字内容 -->
        <div v-else class="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words rounded-xl bg-muted/30 border border-border p-3">
          {{ submission.content || '（无文字说明）' }}
        </div>

        <!-- 附件 -->
        <div v-if="submission.files && submission.files.length" class="space-y-1.5">
          <div class="text-xs font-medium text-muted-foreground">附件（{{ submission.files.length }}）</div>
          <div
            v-for="(f, i) in submission.files"
            :key="i"
            class="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2 text-xs"
          >
            <FileText :size="12" class="shrink-0 text-muted-foreground" />
            <span class="flex-1 truncate text-foreground">{{ f.name }}</span>
            <span class="text-muted-foreground shrink-0">{{ f.size || '' }}</span>
            <a
              v-if="f.url"
              :href="fileUrl(f)"
              target="_blank"
              rel="noopener"
              class="text-primary hover:underline shrink-0"
            >下载</a>
          </div>
        </div>

        <!-- 教师评语 -->
        <div v-if="submission.feedback" class="rounded-xl bg-blue-50 border border-blue-200 p-3">
          <div class="text-xs font-medium text-blue-700 mb-1">教师评语</div>
          <div class="text-sm text-blue-900 whitespace-pre-wrap break-words">{{ submission.feedback }}</div>
        </div>
      </div>
    </div>

    <button
      type="button"
      class="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
      @click="$emit('resubmit')"
    >
      重新提交
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { CheckCircle2, Clock, FileText } from 'lucide-vue-next';
import { highlightCode } from '@/utils/codeHighlight';

const props = defineProps({
  submission: { type: Object, required: true },
  kind: { type: String, default: 'text' },
  language: { type: String, default: 'python' },
});
defineEmits(['resubmit']);

const highlighted = computed(() => highlightCode(props.submission.content, props.language));

const statusCls = computed(() => {
  const s = props.submission.status;
  if (s === '已通过' || s === '已完成') return 'bg-emerald-50 text-emerald-700';
  if (s === '待审核') return 'bg-amber-50 text-amber-700';
  if (s === '已打回' || s === '已驳回') return 'bg-red-50 text-red-600';
  return 'bg-muted text-muted-foreground';
});

function fileUrl(f) {
  if (!f.url) return '#';
  return f.url.startsWith('http') ? f.url : `${import.meta.env.VITE_API_BASE || ''}${f.url}`;
}
</script>
