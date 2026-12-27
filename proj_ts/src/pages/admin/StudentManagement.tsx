import { useState, useRef } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { adminStudents } from '@/data/mockData';
import { Upload, Search, RotateCcw, Eye, Edit2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

type Student = typeof adminStudents[0] & { isNew?: boolean };

function genStudentAccount(studentId: string) {
  return { account: studentId, password: `S@${studentId}` };
}

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>(adminStudents);
  const [search, setSearch] = useState('');
  const [showImportResult, setShowImportResult] = useState(false);
  const [importedStudents, setImportedStudents] = useState<Student[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = students.filter(
    (s) => s.name.includes(search) || s.studentId.includes(search) || s.class.includes(search)
  );

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast.error('文件格式错误，请上传 .xlsx 文件');
      return;
    }
    const mockImported: Student[] = [
      { id: `S${Date.now()}1`, name: '冯小燕', studentId: '2021101', class: '计科21-5班', email: 'fxy@edu.cn', phone: '139****0011', status: '正常', ...genStudentAccount('2021101'), isNew: true },
      { id: `S${Date.now()}2`, name: '邓浩宇', studentId: '2021102', class: '计科21-5班', email: 'dhy@edu.cn', phone: '139****0012', status: '正常', ...genStudentAccount('2021102'), isNew: true },
      { id: `S${Date.now()}3`, name: '彭思雨', studentId: '2021103', class: '计科21-6班', email: 'psy@edu.cn', phone: '139****0013', status: '正常', ...genStudentAccount('2021103'), isNew: true },
    ];
    setImportedStudents(mockImported);
    setShowImportResult(true);
    toast.success(`解析成功，共 ${mockImported.length} 条学生记录`);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const confirmImport = () => {
    setStudents((prev) => [...importedStudents, ...prev]);
    setShowImportResult(false);
    setImportedStudents([]);
    toast.success('导入成功，账号密码已自动生成');
  };

  const resetPassword = (name: string) => {
    toast.success(`已重置 ${name} 的密码`);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">学生管理</h1>
            <p className="text-muted-foreground text-sm mt-1">共 {students.length} 名学生</p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shrink-0"
          >
            <Upload size={16} />
            导入学生
          </button>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
        </div>

        {showImportResult && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
            <div className="font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle size={18} />
              解析完成，共 {importedStudents.length} 条记录，账号密码已自动生成
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="text-left">
                    {['姓名', '学号', '班级', '账号', '初始密码'].map((h) => (
                      <th key={h} className="pr-4 pb-2 text-emerald-700 font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {importedStudents.map((s) => (
                    <tr key={s.id}>
                      <td className="pr-4 py-2 font-medium text-emerald-900 whitespace-nowrap">{s.name}</td>
                      <td className="pr-4 py-2 text-emerald-700 whitespace-nowrap">{s.studentId}</td>
                      <td className="pr-4 py-2 text-emerald-700 whitespace-nowrap">{s.class}</td>
                      <td className="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{s.account}</td>
                      <td className="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{s.password}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={confirmImport} className="h-9 px-5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">确认导入</button>
              <button type="button" onClick={() => setShowImportResult(false)} className="h-9 px-5 border border-emerald-300 text-emerald-700 rounded-xl text-sm hover:bg-emerald-100 transition-colors">取消</button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-border p-4">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索姓名、学号、班级..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px]">
              <thead className="bg-muted/50">
                <tr>
                  {['学生', '学号', '班级', '邮箱', '状态', '操作'].map((h) => (
                    <th key={h} className="text-left px-4 h-11 text-muted-foreground text-sm font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((s) => (
                  <tr key={s.id} className={`hover:bg-muted/30 transition-colors ${s.isNew ? 'bg-emerald-50/50' : ''}`}>
                    <td className="px-4 h-14">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground text-xs font-semibold shrink-0">{s.name[0]}</div>
                        <div>
                          <div className="text-sm font-medium text-foreground">{s.name}</div>
                          {s.isNew && <div className="text-xs text-emerald-600">新导入</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{s.studentId}</td>
                    <td className="px-4 h-14 text-sm text-foreground whitespace-nowrap">{s.class}</td>
                    <td className="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{s.email}</td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.status === '正常' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{s.status}</span>
                    </td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button type="button" className="text-muted-foreground hover:text-foreground transition-colors" title="查看"><Eye size={15} /></button>
                        <button type="button" className="text-muted-foreground hover:text-foreground transition-colors" title="编辑"><Edit2 size={15} /></button>
                        <button type="button" onClick={() => resetPassword(s.name)} className="text-muted-foreground hover:text-foreground transition-colors" title="重置密码"><RotateCcw size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
