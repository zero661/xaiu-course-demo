/**
 * 互评异常检测：基于 Z-Score
 * 若某条评分与该被评学生所有评分的均值偏离超过 2 个标准差，则标记为异常（异常互评可能为恶意打分或人情分）。
 */
export function detectAbnormalReviews(reviews) {
  const byTarget = {};
  for (const r of reviews) {
    if (!byTarget[r.toStudent]) byTarget[r.toStudent] = [];
    byTarget[r.toStudent].push(r);
  }

  const anomalies = [];
  for (const [target, list] of Object.entries(byTarget)) {
    if (list.length < 3) continue;
    const scores = list.map((r) => Number(r.score));
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((acc, s) => acc + (s - mean) ** 2, 0) / scores.length;
    const std = Math.sqrt(variance);
    if (std === 0) continue;

    for (const r of list) {
      const z = (Number(r.score) - mean) / std;
      if (Math.abs(z) > 2) {
        anomalies.push({
          reviewId: r.id,
          toStudent: target,
          score: r.score,
          mean: Number(mean.toFixed(1)),
          zScore: Number(z.toFixed(2)),
          reason: z > 0 ? '显著高于平均分（疑似人情分）' : '显著低于平均分（疑似恶意差评）',
        });
      }
    }
  }
  return anomalies;
}

/** 简单统计：均值、标准差、极值 */
export function scoreSummary(scores = []) {
  if (!scores.length) return { avg: 0, std: 0, min: 0, max: 0 };
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance = scores.reduce((acc, s) => acc + (s - avg) ** 2, 0) / scores.length;
  return {
    avg: Number(avg.toFixed(1)),
    std: Number(Math.sqrt(variance).toFixed(2)),
    min: Math.min(...scores),
    max: Math.max(...scores),
  };
}
