<template>
  <div v-if="resource" class="fixed inset-0 z-[60] flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-black/50" @click="close" />
    <div class="relative bg-white rounded-2xl border border-border w-full max-w-4xl max-h-[90dvh] flex flex-col overflow-hidden">
      <div class="flex items-center gap-3 px-5 py-3.5 border-b border-border shrink-0">
        <div class="min-w-0 flex-1">
          <div class="font-semibold text-foreground truncate">{{ resource.name }}</div>
          <div class="text-xs text-muted-foreground mt-0.5">{{ resource.size || '未知大小' }} · {{ resource.uploadTime || '' }}</div>
        </div>
        <a
          :href="resource.url"
          :download="resource.name"
          class="h-9 px-3 rounded-xl border border-border text-sm text-foreground hover:bg-muted/50 flex items-center gap-1 shrink-0"
        >
          <Download :size="14" />下载
        </a>
        <button type="button" class="text-muted-foreground hover:text-foreground shrink-0" @click="close">
          <X :size="20" />
        </button>
      </div>

      <div class="flex-1 overflow-auto bg-muted/20 flex items-center justify-center min-h-[240px]">
        <img v-if="kind === 'image'" :src="resource.url" :alt="resource.name" class="max-w-full max-h-[75dvh] object-contain" />
        <iframe v-else-if="kind === 'pdf'" :src="resource.url" class="w-full h-[75dvh] bg-white" title="PDF 预览" />
        <video v-else-if="kind === 'video'" :src="resource.url" controls class="max-w-full max-h-[75dvh]" />
        <audio v-else-if="kind === 'audio'" :src="resource.url" controls class="w-full max-w-md p-6" />
        <pre v-else-if="kind === 'text'" class="w-full h-full min-h-[60dvh] p-5 text-sm text-foreground whitespace-pre-wrap break-words bg-white">{{ textContent || '加载中...' }}</pre>
        <div v-else class="text-center p-10">
          <File :size="40" class="mx-auto text-muted-foreground/40" />
          <p class="text-sm text-muted-foreground mt-3">该文件类型暂不支持在线预览</p>
          <a
            :href="resource.url"
            :download="resource.name"
            class="inline-flex items-center gap-1.5 mt-4 h-9 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
          >
            <Download :size="14" />下载文件
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { Download, File, X } from 'lucide-vue-next';

const props = defineProps({
  resource: { type: Object, default: null },
});
const emit = defineEmits(['close']);

const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'];
const TEXT_EXT = ['txt', 'md', 'csv', 'json', 'log', 'js', 'ts', 'html', 'css', 'xml', 'yml', 'yaml'];
const VIDEO_EXT = ['mp4', 'webm', 'ogg', 'mov'];
const AUDIO_EXT = ['mp3', 'wav', 'ogg', 'm4a', 'aac'];

const ext = computed(() => {
  const type = String(props.resource?.type || '').toLowerCase();
  if (type) return type;
  const name = String(props.resource?.name || '');
  return name.includes('.') ? name.split('.').pop().toLowerCase() : '';
});

const kind = computed(() => {
  const e = ext.value;
  if (IMAGE_EXT.includes(e)) return 'image';
  if (e === 'pdf') return 'pdf';
  if (VIDEO_EXT.includes(e)) return 'video';
  if (AUDIO_EXT.includes(e)) return 'audio';
  if (TEXT_EXT.includes(e)) return 'text';
  return 'other';
});

const textContent = ref('');
watch(
  () => props.resource,
  async (r) => {
    textContent.value = '';
    if (!r || kind.value !== 'text') return;
    try {
      const res = await fetch(r.url);
      textContent.value = res.ok ? await res.text() : '文件读取失败';
    } catch {
      textContent.value = '文件读取失败';
    }
  },
  { immediate: true }
);

function close() {
  emit('close');
}
</script>
