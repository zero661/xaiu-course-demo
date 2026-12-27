import { useState, useRef } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { adminTeachers } from '@/data/mockData';
import { Upload, Search, RotateCcw, Eye, Edit2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

type Teacher = typeof adminTeachers[0] & { isNew?: boolean };

function genAccount(name: string, workId: string) {
  const pinyin: Record<string, string> = { 张: 'zhang', 李: 'li', 王: 'wang', 刘: 'liu', 陈: 'chen', 赵: 'zhao', 孙: 'sun', 周: 'zhou', 吴: 'wu', 林: 'lin', 黄: 'huang' };
  const first = pinyin[name[0]] ?? 'user';
  return { account: `${first}${workId.slice(-4)}`, password: `${first.charAt(0).toUpperCase()}${first.slice(1)}@${workId.slice(-4)}` };
}

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState<Teacher[]>(adminTeachers);
  const [search, setSearch] = useState('');
  const [showImportResult, setShowImportResult] = useState(false);
  const [importedTeachers, setImportedTeachers] = useState<Teacher[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = teachers.filter(
    (t) => t.name.includes(search) || t.workId.includes(search) || t.department.includes(search)
  );

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast.error('文件格式错误，请上传 .xlsx 文件');
      return;
    }
    // Mock 解析：生成3个示例教师
    const mockImported: Teacher[] = [
      { id: `T${Date.now()}1`, name: '周明华', workId: 'T2026001', email: 'zhoumh@edu.cn', phone: '139****0001', department: '计算机学院', status: '正常', courses: 0, ...genAccount('周', 'T2026001'), isNew: true },
      { id: `T${Date.now()}2`, name: '韩雪梅', workId: 'T2026002', email: 'hanxm@edu.cn', phone: '139****0002', department: '软件学院', status: '正常', courses: 0, ...genAccount('韩', 'T2026002'), isNew: true },
      { id: `T${Date.now()}3`, name: '秦浩然', workId: 'T2026003', email: 'qinhr@edu.cn', phone: '139****0003', department: '信息学院', status: '正常', courses: 0, ...genAccount('秦', 'T2026003'), isNew: true },
    ];
    setImportedTeachers(mockImported);
    setShowImportResult(true);
    toast.success(`解析成功，共 ${mockImported.length} 条教师记录`);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const confirmImport = () => {
    setTeachers((prev) => [...importedTeachers, ...prev]);
    setShowImportResult(false);
    setImportedTeachers([]);
    toast.success('导入成功，账号密码已自动生成');
  };

  const resetPassword = (name: string) => {
    toast.success(`已重置 ${name} 的密码`, { description: '新密码已发送至邮箱' });
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">教师管理</h1>
            <p className="text-muted-foreground text-sm mt-1">共 {teachers.length} 名教师</p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 h-10 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shrink-0"
          >
            <Upload size={16} />
            导入教师
          </button>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
        </div>

        {/* 导入预览 */}
        {showImportResult && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-emerald-800 flex items-center gap-2">
                <CheckCircle size={18} />
                解析完成，共 {importedTeachers.length} 条记录，账号密码已自动生成
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="text-left">
                    {['姓名', '工号', '部门', '账号', '初始密码'].map((h) => (
                      <th key={h} className="pr-4 pb-2 text-emerald-700 font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100">
                  {importedTeachers.map((t) => (
                    <tr key={t.id}>
                      <td className="pr-4 py-2 font-medium text-emerald-900 whitespace-nowrap">{t.name}</td>
                      <td className="pr-4 py-2 text-emerald-700 whitespace-nowrap">{t.workId}</td>
                      <td className="pr-4 py-2 text-emerald-700 whitespace-nowrap">{t.department}</td>
                      <td className="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{t.account}</td>
                      <td className="pr-4 py-2 font-mono text-emerald-800 whitespace-nowrap">{t.password}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={confirmImport} className="h-9 px-5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors">
                确认导入
              </button>
              <button type="button" onClick={() => setShowImportResult(false)} className="h-9 px-5 border border-emerald-300 text-emerald-700 rounded-xl text-sm hover:bg-emerald-100 transition-colors">
                取消
              </button>
            </div>
          </div>
        )}

        {/* 搜索 */}
        <div className="bg-white rounded-2xl border border-border p-4">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="搜索姓名、工号、院系..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* 表格 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead className="bg-muted/50">
                <tr>
                  {['姓名', '工号', '邮箱', '所属院系', '课程数', '状态', '操作'].map((h) => (
                    <th key={h} className="text-left px-4 h-11 text-muted-foreground text-sm font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((t) => (
                  <tr key={t.id} className={`hover:bg-muted/30 transition-colors ${t.isNew ? 'bg-emerald-50/50' : ''}`}>
                    <td className="px-4 h-14">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">
                          {t.name[0]}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-foreground">{t.name}</div>
                          {t.isNew && <div className="text-xs text-emerald-600">新导入</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{t.workId}</td>
                    <td className="px-4 h-14 text-sm text-muted-foreground whitespace-nowrap">{t.email}</td>
                    <td className="px-4 h-14 text-sm text-foreground whitespace-nowrap">{t.department}</td>
                    <td className="px-4 h-14 text-sm text-foreground whitespace-nowrap">{t.courses}</td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        t.status === '正常' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                      }`}>{t.status}</span>
                    </td>
                    <td className="px-4 h-14 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button type="button" className="text-muted-foreground hover:text-foreground transition-colors" title="查看"><Eye size={15} /></button>
                        <button type="button" className="text-muted-foreground hover:text-foreground transition-colors" title="编辑"><Edit2 size={15} /></button>
                        <button type="button" onClick={() => resetPassword(t.name)} className="text-muted-foreground hover:text-foreground transition-colors" title="重置密码"><RotateCcw size={15} /></button>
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
