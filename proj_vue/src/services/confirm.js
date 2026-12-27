import { reactive } from 'vue';

/**
 * 全局确认弹窗状态。
 * 统一替代 window.confirm / alert，保证所有二次确认使用同一套视觉与交互。
 */
export const confirmState = reactive({
  open: false,
  title: '',
  description: '',
  confirmText: '确定',
  cancelText: '取消',
  danger: false,
  resolve: null,
});

/**
 * 打开确认弹窗，返回 Promise<boolean>。
 * 支持 confirmAction('确认删除？') 或 confirmAction({ title, description, danger })
 */
export function confirmAction(options = {}) {
  const opts = typeof options === 'string' ? { title: options } : options;
  // 若已有弹窗未关闭，先按取消处理，避免 Promise 悬挂
  if (confirmState.resolve) {
    confirmState.resolve(false);
    confirmState.resolve = null;
  }
  confirmState.title = opts.title || '请确认操作';
  confirmState.description = opts.description || '';
  confirmState.confirmText = opts.confirmText || '确定';
  confirmState.cancelText = opts.cancelText || '取消';
  confirmState.danger = Boolean(opts.danger);
  confirmState.open = true;
  return new Promise((resolve) => {
    confirmState.resolve = resolve;
  });
}

export function resolveConfirm(value) {
  const resolve = confirmState.resolve;
  confirmState.open = false;
  confirmState.resolve = null;
  if (resolve) resolve(Boolean(value));
}
