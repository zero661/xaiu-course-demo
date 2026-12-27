/**
 * 轻量代码高亮：无第三方依赖，按语言关键字/字符串/注释着色。
 * 供「代码提交编辑器」与「提交结果查看」共用，避免逻辑散落各处。
 */
export const LANGUAGES = [
  { v: 'python', l: 'Python', kw: 'False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|print|len|range' },
  { v: 'javascript', l: 'JavaScript', kw: 'await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield|async|console' },
  { v: 'java', l: 'Java', kw: 'abstract|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|synchronized|this|throw|throws|try|void|volatile|while|String|System' },
  { v: 'cpp', l: 'C++', kw: 'auto|bool|break|case|catch|char|class|const|continue|default|delete|do|double|else|enum|extern|float|for|friend|if|inline|int|long|namespace|new|operator|private|protected|public|return|short|signed|sizeof|static|struct|switch|template|this|throw|try|typedef|typename|union|unsigned|using|virtual|void|volatile|while|include|std|cout|cin' },
  { v: 'c', l: 'C', kw: 'auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|restrict|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while|include|printf|scanf' },
  { v: 'go', l: 'Go', kw: 'break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var|fmt' },
  { v: 'sql', l: 'SQL', kw: 'select|from|where|insert|into|values|update|set|delete|create|table|alter|drop|join|left|right|inner|outer|on|group|by|order|having|limit|and|or|not|null|as|distinct|count|sum|avg|max|min' },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** 返回可直接 v-html 的高亮 HTML */
export function highlightCode(code, lang) {
  if (!code) return '';
  const item = LANGUAGES.find((l) => l.v === lang) || LANGUAGES[0];
  let html = escapeHtml(code);
  // 字符串
  html = html.replace(/(&quot;[\s\S]*?&quot;|&#39;[\s\S]*?&#39;|`[\s\S]*?`)/g, '<span style="color:#6ee7b7">$1</span>');
  // 注释
  html = html.replace(/(\/\/[^\n]*|#[^\n]*)/g, '<span style="color:#64748b">$1</span>');
  // 关键字
  const re = new RegExp(`\\b(${item.kw})\\b`, 'gi');
  html = html.replace(re, '<span style="color:#38bdf8;font-weight:600">$1</span>');
  return html;
}

/** 判断任务是否属于「程序类」，据此决定提交区展示代码编辑器还是文本域 */
export function isCodeTask(task) {
  return /程序|编程|代码|算法|数据结构/.test(
    `${task?.type || ''}${task?.name || ''}${task?.chapter || ''}`,
  );
}
