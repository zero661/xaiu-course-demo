import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '@/components/layouts/StudentLayout';
import { currentStudentProfile } from '@/data/mockData';
import { Camera, Lock, User, Mail, Phone, School, Eye, EyeOff, CheckCircle, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const navigate = useNavigate();
  const profile = currentStudentProfile;

  // ── 头像 ──
  const [avatar, setAvatar] = useState<string>(profile.avatar || '');
  const avatarRef = useRef<HTMLInputElement>(null);
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('图片不能超过 5MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => { setAvatar(ev.target?.result as string); toast.success('头像已更新'); };
    reader.readAsDataURL(file);
  };

  // ── 修改密码 ──
  const [showPwdPanel, setShowPwdPanel] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const pwdStrength = (pwd: string) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^a-zA-Z0-9]/.test(pwd)) score++;
    return score;
  };
  const strength = pwdStrength(newPwd);
  const strengthLabel = ['', '弱', '中', '强', '很强'][strength];
  const strengthColor = ['', 'bg-red-400', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500'][strength];

  const handleChangePwd = () => {
    if (!oldPwd.trim()) { toast.error('请输入当前密码'); return; }
    if (newPwd.length < 8) { toast.error('新密码不少于8位'); return; }
    if (newPwd !== confirmPwd) { toast.error('两次密码不一致'); return; }
    toast.success('密码修改成功', { description: '请使用新密码登录' });
    setOldPwd(''); setNewPwd(''); setConfirmPwd('');
    setShowPwdPanel(false);
  };

  const inputCls = 'w-full h-11 px-3 rounded-xl border border-border text-sm outline-none bg-background focus:border-primary transition-colors';

  return (
    <StudentLayout title="个人资料">
      <div className="px-4 py-4 space-y-4">
        {/* 头像区域 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {avatar ? (
                <img src={avatar} alt="头像" className="w-20 h-20 rounded-full object-cover border-2 border-border" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold border-2 border-border">
                  {profile.name[0]}
                </div>
              )}
              <button
                type="button"
                onClick={() => avatarRef.current?.click()}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center border-2 border-white shadow-sm hover:opacity-90 transition-opacity"
              >
                <Camera size={13} />
              </button>
              <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-foreground text-xl">{profile.name}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{profile.role} · {profile.class}</div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <CheckCircle size={10} />已认证
                </span>
                <span className="text-xs text-muted-foreground">学号 {profile.studentId}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => avatarRef.current?.click()}
            className="mt-4 w-full h-10 border border-border text-foreground rounded-xl text-sm hover:bg-muted/50 transition-colors flex items-center justify-center gap-2"
          >
            <Camera size={15} />更换头像
          </button>
        </div>

        {/* 基本信息 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold text-foreground">基本信息</span>
          </div>
          <div className="divide-y divide-border">
            {[
              { icon: User, label: '姓名', value: profile.name },
              { icon: Mail, label: '邮箱', value: profile.email },
              { icon: Phone, label: '手机', value: profile.phone },
              { icon: School, label: '学院', value: profile.department },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-4 py-3.5">
                <Icon size={15} className="text-muted-foreground shrink-0" />
                <span className="text-sm text-muted-foreground w-14 shrink-0">{label}</span>
                <span className="text-sm text-foreground font-medium flex-1 min-w-0 truncate">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 修改密码 */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPwdPanel((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Lock size={16} className="text-muted-foreground" />
              <span className="text-sm font-semibold text-foreground">修改密码</span>
            </div>
            <span className="text-xs text-primary">{showPwdPanel ? '收起' : '展开'}</span>
          </button>

          {showPwdPanel && (
            <div className="px-4 pb-4 space-y-3 border-t border-border pt-4">
              {/* 当前密码 */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">当前密码</label>
                <div className="relative">
                  <input type={showOld ? 'text' : 'password'} value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} placeholder="请输入当前密码" className={`${inputCls} pr-10`} />
                  <button type="button" onClick={() => setShowOld((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showOld ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* 新密码 */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">新密码（至少8位）</label>
                <div className="relative">
                  <input type={showNew ? 'text' : 'password'} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="请输入新密码" className={`${inputCls} pr-10`} />
                  <button type="button" onClick={() => setShowNew((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {newPwd && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex gap-1 flex-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthColor : 'bg-muted'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">{strengthLabel}</span>
                  </div>
                )}
              </div>

              {/* 确认密码 */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">确认新密码</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="再次输入新密码" className={`${inputCls} pr-10 ${confirmPwd && confirmPwd !== newPwd ? 'border-red-400 focus:border-red-400' : ''}`} />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {confirmPwd && confirmPwd !== newPwd && (
                  <p className="text-xs text-red-500 mt-1">两次密码不一致</p>
                )}
              </div>

              <button
                type="button"
                onClick={handleChangePwd}
                className="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                确认修改密码
              </button>
            </div>
          )}
        </div>

        {/* 退出登录 */}
        <div className="bg-white rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">退出登录</div>
              <div className="text-xs text-muted-foreground mt-0.5">退出后需重新登录才能使用</div>
            </div>
            <button
              type="button"
              onClick={() => { toast.success('已退出登录'); navigate('/login'); }}
              className="flex items-center gap-2 h-10 px-4 border border-red-200 text-red-600 bg-red-50 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
            >
              <LogOut size={15} />退出登录
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
