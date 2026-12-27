import { useState } from 'react';
import TeacherLayout from '@/components/layouts/TeacherLayout';
import { tasks, subTasks, submissions, teachingClasses } from '@/data/mockData';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export default function TaskMonitor() {
  const [selectedTask, setSelectedTask] = useState(tasks[0]);
  const [selectedClass, setSelectedClass] = useState(teachingClasses[0].id);

  const taskSubmissions = submissions.filter((s) =>
    s.task.includes(selectedTask.name.slice(0, 4))
  );

  return (
    <TeacherLayout>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">任务监控</h1>
            <p className="text-muted-foreground text-sm mt-1">管理任务发布与审核提交</p>
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary cursor-pointer"
          >
            {teachingClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="flex gap-5" style={{ height: 'calc(100vh - 200px)', minHeight: '500px' }}>
          {/* 左侧任务列表 */}
          <div className="w-64 shrink-0 bg-white rounded-2xl border border-border overflow-hidden flex flex-col">
            <div className="px-4 py-3.5 border-b border-border font-semibold text-foreground text-sm shrink-0">任务列表</div>
            <div className="divide-y divide-border overflow-y-auto flex-1">
              {tasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTask(t)}
                  className={`w-full text-left px-4 py-3.5 transition-colors ${
                    selectedTask.id === t.id ? 'bg-primary/5 border-l-2 border-primary' : 'hover:bg-muted/30'
                  }`}
                >
                  <div className="text-sm font-medium text-foreground truncate">{t.name}</div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs text-muted-foreground">{t.deadline}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      t.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                      t.status === '已逾期' ? 'bg-red-50 text-red-600' :
                      t.status === '未开始' ? 'bg-muted text-muted-foreground' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {t.completionRate}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 右侧任务详情 */}
          <div className="flex-1 min-w-0 space-y-4 overflow-y-auto pr-1">
            {/* 任务信息 */}
            <div className="bg-white rounded-2xl border border-border p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="text-lg font-bold text-foreground">{selectedTask.name}</h2>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock size={14} /> 截止：{selectedTask.deadline}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      selectedTask.priority === '高' ? 'bg-red-50 text-red-600' :
                      selectedTask.priority === '中' ? 'bg-amber-50 text-amber-700' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {selectedTask.priority}优先级
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      selectedTask.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                      selectedTask.status === '已逾期' ? 'bg-red-50 text-red-600' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {selectedTask.status}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-foreground">{selectedTask.completionRate}%</div>
                  <div className="text-xs text-muted-foreground mt-0.5">完成率</div>
                </div>
              </div>
              <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${selectedTask.completionRate}%` }} />
              </div>
            </div>

            {/* 子任务 */}
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">子任务列表</div>
              <div className="divide-y divide-border">
                {subTasks.map((st) => (
                  <div key={st.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      st.status === '已完成' ? 'text-emerald-500' :
                      st.status === '进行中' ? 'text-amber-500' : 'text-muted-foreground'
                    }`}>
                      {st.status === '已完成' ? <CheckCircle size={18} /> : <Clock size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-foreground">{st.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">负责人：{st.assignee}</div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{st.deadline}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                      st.status === '已完成' ? 'bg-emerald-50 text-emerald-700' :
                      st.status === '进行中' ? 'bg-amber-50 text-amber-700' :
                      'bg-muted text-muted-foreground'
                    }`}>{st.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 提交记录 */}
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border font-semibold text-foreground text-sm">提交记录</div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px]">
                  <thead className="bg-muted/50">
                    <tr>
                      {['学生', '文件', '提交时间', '状态', '审核'].map((h) => (
                        <th key={h} className="text-left px-4 h-10 text-muted-foreground text-xs font-medium whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {submissions.map((s) => (
                      <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 h-12 text-sm font-medium text-foreground whitespace-nowrap">{s.student}</td>
                        <td className="px-4 h-12 text-sm text-muted-foreground whitespace-nowrap">{s.file}</td>
                        <td className="px-4 h-12 text-xs text-muted-foreground whitespace-nowrap">{s.time}</td>
                        <td className="px-4 h-12 whitespace-nowrap">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            s.status === '已通过' ? 'bg-emerald-50 text-emerald-700' :
                            s.status === '已驳回' ? 'bg-red-50 text-red-600' :
                            'bg-amber-50 text-amber-700'
                          }`}>{s.status}</span>
                        </td>
                        <td className="px-4 h-12 whitespace-nowrap">
                          {s.status === '待审核' && (
                            <div className="flex items-center gap-2">
                              <button type="button" className="text-emerald-600 hover:text-emerald-700 transition-colors">
                                <CheckCircle size={16} />
                              </button>
                              <button type="button" className="text-red-500 hover:text-red-600 transition-colors">
                                <XCircle size={16} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}
