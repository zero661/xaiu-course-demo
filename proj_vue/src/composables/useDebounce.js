import { ref, watch, onBeforeUnmount } from 'vue';

/**
 * 防抖值：输入停止 delay 毫秒后才更新，用于搜索框等高频输入场景。
 * @param {import('vue').Ref} source 原始响应式值
 * @param {number} delay 防抖时长（毫秒）
 */
export function useDebounce(source, delay = 300) {
  const debounced = ref(source.value);
  let timer = null;
  watch(source, (value) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      debounced.value = value;
    }, delay);
  });
  onBeforeUnmount(() => clearTimeout(timer));
  return debounced;
}
