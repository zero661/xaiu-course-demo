/**
 * ECharts 配置构造器
 * 统一还原 proj_ts（Recharts）中的配色与视觉：主色 hsl(215,33%,17%)、坐标轴 #64748b、网格虚线 #e2e8f0
 */
export const COLORS = {
  primary: 'hsl(215, 33%, 17%)',
  green: 'hsl(142, 71%, 45%)',
  amber: 'hsl(38, 92%, 50%)',
  blue: 'hsl(199, 89%, 48%)',
  violet: 'hsl(262, 83%, 58%)',
  red: 'hsl(0, 84%, 60%)',
  grid: 'hsl(214, 32%, 91%)',
  tick: '#64748b',
};

const tooltipStyle = {
  backgroundColor: '#fff',
  borderColor: 'hsl(214, 32%, 91%)',
  borderWidth: 1,
  borderRadius: 12,
  padding: [8, 12],
  textStyle: { color: '#0f172a', fontSize: 12 },
  extraCssText: 'box-shadow: 0 4px 16px rgba(15,23,42,0.08);',
};

const axis = (extra = {}) => ({
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: { color: COLORS.tick, fontSize: 12 },
  splitLine: { lineStyle: { color: COLORS.grid, type: 'dashed' } },
  ...extra,
});

const gradient = (color, from = 0.15, to = 0) => ({
  type: 'linear',
  x: 0,
  y: 0,
  x2: 0,
  y2: 1,
  colorStops: [
    { offset: 0, color: withAlpha(color, from) },
    { offset: 1, color: withAlpha(color, to) },
  ],
});

function withAlpha(color, alpha) {
  if (color.startsWith('hsl(')) {
    return color.replace('hsl(', 'hsla(').replace(')', `, ${alpha})`);
  }
  return color;
}

/**
 * 折线 / 面积图
 * series: [{ name, data, color, dashed, showArea }]
 */
export function lineOption({ categories, series = [], yMax, legend = false, smooth = true }) {
  return {
    grid: { left: 8, right: 12, top: legend ? 32 : 12, bottom: legend ? 34 : 8, containLabel: true },
    tooltip: { trigger: 'axis', ...tooltipStyle, axisPointer: { type: 'line', lineStyle: { color: COLORS.grid } } },
    legend: legend
      ? { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: COLORS.tick, fontSize: 12 } }
      : undefined,
    xAxis: axis({ type: 'category', boundaryGap: false, data: categories, splitLine: { show: false }, axisLabel: { color: COLORS.tick, fontSize: 12 } }),
    yAxis: axis({ type: 'value', max: yMax }),
    series: series.map((s) => ({
      name: s.name,
      type: 'line',
      data: s.data,
      smooth,
      symbol: 'none',
      lineStyle: { width: 2, color: s.color || COLORS.primary, type: s.dashed ? 'dashed' : 'solid' },
      itemStyle: { color: s.color || COLORS.primary },
      areaStyle: s.showArea ? { color: gradient(s.color || COLORS.primary) } : undefined,
    })),
  };
}

export const areaOption = lineOption;

/**
 * 柱状图
 * series: [{ name, data, color }]
 */
export function barOption({ categories, series = [], yMax, legend = false, horizontal = false, barMaxWidth = 28, stack = false }) {
  const categoryAxis = axis({
    type: 'category',
    data: categories,
    splitLine: { show: false },
    axisLabel: { color: COLORS.tick, fontSize: 11 },
    boundaryGap: true,
  });
  const valueAxis = axis({ type: 'value', max: yMax });

  return {
    grid: { left: 8, right: 12, top: legend ? 32 : 12, bottom: legend ? 34 : 8, containLabel: true },
    tooltip: { trigger: 'axis', ...tooltipStyle, axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(148,163,184,0.08)' } } },
    legend: legend
      ? { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: COLORS.tick, fontSize: 12 } }
      : undefined,
    xAxis: horizontal ? valueAxis : categoryAxis,
    yAxis: horizontal ? categoryAxis : valueAxis,
    series: series.map((s) => ({
      name: s.name,
      type: 'bar',
      data: s.data,
      barMaxWidth,
      stack: stack ? 'total' : undefined,
      itemStyle: { color: s.color || COLORS.primary, borderRadius: horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0] },
    })),
  };
}

/** 饼图 / 环形图 */
export function pieOption({ data = [], radius = ['45%', '70%'], center = ['50%', '50%'], showLabel = true }) {
  return {
    tooltip: { trigger: 'item', ...tooltipStyle },
    legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: COLORS.tick, fontSize: 12 } },
    series: [
      {
        type: 'pie',
        radius,
        center,
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: showLabel ? { color: COLORS.tick, fontSize: 12 } : { show: false },
        data,
      },
    ],
  };
}

/** 雷达图 */
export function radarOption({ indicators = [], series = [] }) {
  return {
    tooltip: tooltipStyle,
    legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: COLORS.tick, fontSize: 12 } },
    radar: {
      indicator: indicators,
      radius: '62%',
      splitLine: { lineStyle: { color: COLORS.grid } },
      splitArea: { areaStyle: { color: ['#fff', 'hsl(210, 40%, 98%)'] } },
      axisLine: { lineStyle: { color: COLORS.grid } },
      axisName: { color: COLORS.tick, fontSize: 11 },
    },
    series: [
      {
        type: 'radar',
        data: series.map((s) => ({
          name: s.name,
          value: s.data,
          lineStyle: { color: s.color || COLORS.primary },
          itemStyle: { color: s.color || COLORS.primary },
          areaStyle: { color: withAlpha(s.color || COLORS.primary, 0.12) },
        })),
      },
    ],
  };
}

/** 散点图 */
export function scatterOption({ points = [], color = COLORS.primary, categories }) {
  return {
    grid: { left: 8, right: 12, top: 12, bottom: 8, containLabel: true },
    tooltip: { trigger: 'item', ...tooltipStyle },
    xAxis: axis({ type: 'category', data: categories, splitLine: { show: false }, axisLabel: { color: COLORS.tick, fontSize: 11 } }),
    yAxis: axis({ type: 'value' }),
    series: [{ type: 'scatter', symbolSize: 10, data: points, itemStyle: { color } }],
  };
}
