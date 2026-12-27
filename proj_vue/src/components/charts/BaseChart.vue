<template>
  <div ref="el" :style="{ width: '100%', height: `${height}px` }" />
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: Number, default: 220 },
});

const el = ref(null);
let chart = null;
let ro = null;

const render = () => {
  if (!chart) return;
  chart.setOption(props.option, true);
  chart.resize();
};

onMounted(() => {
  chart = echarts.init(el.value);
  render();
  ro = new ResizeObserver(() => chart && chart.resize());
  ro.observe(el.value);
});

watch(() => props.option, render, { deep: true });
watch(() => props.height, () => chart && chart.resize());

onBeforeUnmount(() => {
  if (ro) ro.disconnect();
  if (chart) chart.dispose();
  chart = null;
});
</script>
