<template>
  <div class="bg-white rounded-2xl border border-border overflow-hidden">
    <div class="px-4 py-3 border-b border-border flex items-center gap-2">
      <component :is="kind === 'code' ? Code2 : Type" :size="15" class="text-primary" />
      <span class="text-sm font-semibold text-foreground">{{ kind === 'code' ? '代码提交' : '文档 / 文字提交' }}</span>
      <select
        v-if="kind === 'code'"
        :value="language"
        class="ml-auto h-8 px-2.5 rounded-lg border border-border text-xs outline-none bg-background focus:border-primary"
        @change="$emit('update:language', $event.target.value)"
      >
        <option v-for="l in LANGUAGES" :key="l.v" :value="l.v">{{ l.l }}</option>
      </select>
    </div>

    <!-- 代码：双层透明叠加，输入即高亮 -->
    <div v-if="kind === 'code'" class="p-4">
      <div class="relative rounded-xl border border-border bg-slate-900">
        <pre class="p-3 text-xs font-mono leading-relaxed text-slate-200 overflow-auto max-h-[460px] whitespace-pre-wrap break-all m-0"><code v-html="highlighted || '<span class=&quot;text-slate-500&quot;>在此粘贴或编写代码...</span>'" /></pre>
        <textarea
          :value="content"
          rows="18"
          spellcheck="false"
          class="absolute inset-0 w-full h-full px-3 py-3 text-xs font-mono leading-relaxed outline-none resize-none bg-transparent text-transparent caret-white whitespace-pre-wrap break-all"
          @input="$emit('update:content', $event.target.value)"
        ></textarea>
      </div>
    </div>

    <!-- 文字 -->
    <div v-else class="p-4">
      <textarea
        :value="content"
        rows="8"
        placeholder="填写提交说明、讨论结果或文档正文..."
        class="w-full px-3 py-2.5 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary resize-y transition-colors"
        @input="$emit('update:content', $event.target.value)"
      ></textarea>
    </div>

    <!-- 附件 -->
    <div class="px-4 pb-4 space-y-2">
      <label class="flex items-center justify-center gap-2 h-11 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:border-primary/40 hover:text-primary cursor-pointer transition-colors">
        <Upload :size="15" />上传附件（PDF、Word、图片、压缩包等）
        <input
          type="file"
          class="hidden"
          multiple
          accept=".pdf,.doc,.docx,.pptx,.xlsx,.txt,.md,.png,.jpg,.jpeg,.zip,.py,.js,.java,.cpp,.c,.go,.sql"
          @change="onFilesChange"
        />
      </label>
      <div v-if="files.length > 0" class="space-y-1">
        <div v-for="(f, i) in files" :key="i" class="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 text-xs">
          <FileText :size="12" class="shrink-0 text-muted-foreground" />
          <span class="flex-1 truncate text-foreground">{{ f.name }}</span>
          <span class="text-muted-foreground shrink-0">{{ (f.size / 1024).toFixed(0) }} KB</span>
          <button type="button" class="text-muted-foreground hover:text-red-500 transition-colors shrink-0" @click="removeFile(i)">
            <X :size="12" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Type, Code2, Upload, FileText, X } from 'lucide-vue-next';
import { LANGUAGES, highlightCode } from '@/utils/codeHighlight';

const props = defineProps({
  kind: { type: String, default: 'text' }, // 'code' | 'text'
  content: { type: String, default: '' },
  language: { type: String, default: 'python' },
  files: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:content', 'update:language', 'update:files']);

const highlighted = computed(() => highlightCode(props.content, props.language));

function onFilesChange(e) {
  const next = [...props.files, ...Array.from(e.target.files ?? [])];
  emit('update:files', next);
  e.target.value = '';
}
function removeFile(i) {
  emit('update:files', props.files.filter((_, idx) => idx !== i));
}
</script>
