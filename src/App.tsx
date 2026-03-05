import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  ShieldCheck, 
  ClipboardList, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Plus, 
  LayoutDashboard,
  User,
  Building2,
  Cpu,
  FileText,
  CreditCard,
  Calendar,
  BookOpen,
  Mail
} from 'lucide-react';

interface Plan {
  id: number;
  ai_name: string;
  affiliation: string;
  user_name: string;
  plan_details: string;
  cost: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface Class101 {
  id: number;
  affiliation: string;
  user_name: string;
  course_name: string;
  email: string;
  target_date: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export default function App() {
  const [view, setView] = useState<'user-ai' | 'user-class101' | 'admin'>('user-ai');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [classApps, setClassApps] = useState<Class101[]>([]);
  const [loading, setLoading] = useState(false);
  
  // AI Form State
  const [aiFormData, setAiFormData] = useState({
    ai_name: '',
    affiliation: '',
    user_name: '',
    plan_details: '',
    cost: ''
  });

  // Class 101 Form State
  const [classFormData, setClassFormData] = useState({
    affiliation: '',
    user_name: '',
    course_name: '',
    email: '',
    target_date: ''
  });

  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (view === 'admin') {
      fetchData();
    }
  }, [view]);

  const fetchData = async () => {
    try {
      const [plansRes, classRes] = await Promise.all([
        fetch('/api/plans'),
        fetch('/api/class101')
      ]);
      const plansData = await plansRes.json();
      const classData = await classRes.json();
      setPlans(plansData);
      setClassApps(classData);
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  const formatNumber = (val: string) => {
    const num = val.replace(/[^0-9]/g, '');
    return num ? parseInt(num).toLocaleString() : '';
  };

  const handleCostChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatNumber(e.target.value);
    setAiFormData({ ...aiFormData, cost: formatted });
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...aiFormData,
          cost: parseInt(aiFormData.cost.replace(/,/g, ''))
        })
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Ai 활용계획서가 성공적으로 제출되었습니다.' });
        setAiFormData({ ai_name: '', affiliation: '', user_name: '', plan_details: '', cost: '' });
      } else {
        setMessage({ type: 'error', text: '제출에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '서버 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleClassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/class101', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(classFormData)
      });
      if (res.ok) {
        setMessage({ type: 'success', text: '클래스 101 신청이 완료되었습니다.' });
        setClassFormData({ affiliation: '', user_name: '', course_name: '', email: '', target_date: '' });
      } else {
        const errorData = await res.json();
        setMessage({ type: 'error', text: errorData.error || '신청에 실패했습니다.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '서버 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const updateStatus = async (type: 'ai' | 'class', id: number, status: 'approved' | 'rejected') => {
    const endpoint = type === 'ai' ? `/api/plans/${id}/status` : `/api/class101/${id}/status`;
    try {
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const handleAdminClick = () => {
    if (isAdminAuthenticated) {
      setView('admin');
    } else {
      setShowPasswordModal(true);
    }
  };

  const verifyAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPasswordInput })
      });
      if (res.ok) {
        setIsAdminAuthenticated(true);
        setShowPasswordModal(false);
        setView('admin');
        setAdminPasswordInput('');
      } else {
        alert('비밀번호가 틀렸습니다.');
      }
    } catch (error) {
      alert('인증 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-black/5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
              <Cpu className="text-white w-6 h-6" />
            </div>
            <h1 className="font-extrabold text-2xl md:text-3xl tracking-tight">
              서울소방<span className="text-red-600">GPT</span>동호회
            </h1>
          </div>
          <div className="flex bg-[#f0f0f0] p-1 rounded-xl gap-1">
            <button 
              onClick={() => setView('user-ai')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'user-ai' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-black'}`}
            >
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                계획서 신청
              </div>
            </button>
            <button 
              onClick={() => setView('user-class101')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'user-class101' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-black'}`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                클래스 101 신청
              </div>
            </button>
            <button 
              onClick={handleAdminClick}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'admin' ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-black'}`}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                관리자 모드
              </div>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === 'user-ai' && (
            <motion.div 
              key="ai-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="mb-10 text-center">
                <h2 className="text-3xl md:text-4xl font-black mb-3 tracking-tight">Ai 활용계획서 제출</h2>
                <p className="text-gray-500 text-base md:text-lg font-bold">26년 상반기 AI 프로그램 활용을 위한 정보를 입력해주세요</p>
              </div>

              <form onSubmit={handleAiSubmit} className="space-y-6 bg-white p-8 md:p-10 rounded-[2rem] shadow-xl border border-black/5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-indigo-500" /> 활용 AI
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="예: Gemini 1.5 Pro"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={aiFormData.ai_name}
                      onChange={e => setAiFormData({...aiFormData, ai_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-500" /> 소속
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="부서 또는 팀명"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={aiFormData.affiliation}
                      onChange={e => setAiFormData({...aiFormData, affiliation: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-500" /> 성명
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="이름"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={aiFormData.user_name}
                      onChange={e => setAiFormData({...aiFormData, user_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-500" /> 예상 비용 (원)
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="금액 입력"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={aiFormData.cost}
                      onChange={handleCostChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-500" /> 활용 계획
                  </label>
                  <textarea 
                    required
                    rows={5}
                    placeholder="구체적인 활용 계획을 입력해주세요."
                    className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all resize-none text-base font-bold placeholder:text-gray-300 leading-relaxed"
                    value={aiFormData.plan_details}
                    onChange={e => setAiFormData({...aiFormData, plan_details: e.target.value})}
                  />
                </div>

                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full bg-black text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 shadow-lg active:scale-[0.98]"
                >
                  {loading ? '제출 중...' : (
                    <>
                      <Send className="w-5 h-5" />
                      계획서 제출하기
                    </>
                  )}
                </button>

                {message && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl text-center text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}
                  >
                    {message.text}
                  </motion.div>
                )}
              </form>
            </motion.div>
          )}

          {view === 'user-class101' && (
            <motion.div 
              key="class-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="mb-10 text-center">
                <h2 className="text-3xl md:text-4xl font-black mb-3 tracking-tight">클래스 101 신청</h2>
                <p className="text-gray-500 text-base md:text-lg font-bold">원하시는 강의와 수강 희망 날짜를 입력해주세요</p>
              </div>

              <form onSubmit={handleClassSubmit} className="space-y-6 bg-white p-8 md:p-10 rounded-[2rem] shadow-xl border border-black/5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-500" /> 소속
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="부서 또는 팀명"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={classFormData.affiliation}
                      onChange={e => setClassFormData({...classFormData, affiliation: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-500" /> 성명
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="이름"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={classFormData.user_name}
                      onChange={e => setClassFormData({...classFormData, user_name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-violet-500" /> 원하는 강의
                    </label>
                    <input 
                      required
                      type="text"
                      placeholder="강의명을 입력해주세요."
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={classFormData.course_name}
                      onChange={e => setClassFormData({...classFormData, course_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" /> 이메일 주소
                    </label>
                    <input 
                      required
                      type="email"
                      placeholder="이메일을 입력해주세요"
                      className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold placeholder:text-gray-300"
                      value={classFormData.email}
                      onChange={e => setClassFormData({...classFormData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-orange-500" /> 수강 희망 날짜 (기본 2주 제공됩니다.)
                  </label>
                  <input 
                    required
                    type="date"
                    className="w-full px-5 py-3.5 rounded-xl bg-gray-50 border-2 border-black/5 focus:border-black/10 focus:bg-white outline-none transition-all text-base font-bold"
                    value={classFormData.target_date}
                    onChange={e => setClassFormData({...classFormData, target_date: e.target.value})}
                  />
                </div>

                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full bg-black text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 shadow-lg active:scale-[0.98]"
                >
                  {loading ? '신청 중...' : (
                    <>
                      <Send className="w-5 h-5" />
                      신청 완료하기
                    </>
                  )}
                </button>

                {message && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl text-center text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}
                  >
                    {message.text}
                  </motion.div>
                )}
              </form>
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div 
              key="admin-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold mb-2">관리자 대시보드</h2>
                  <p className="text-gray-500">모든 신청 내역을 통합 관리합니다.</p>
                </div>
              </div>

              <div className="space-y-12">
                {/* AI Plans Section */}
                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Cpu className="w-5 h-5" /> Ai 활용계획서 내역
                  </h3>
                  <div className="grid gap-4">
                    {plans.length === 0 ? (
                      <div className="bg-white p-8 rounded-3xl border border-dashed border-gray-200 text-center text-gray-400">
                        내역이 없습니다.
                      </div>
                    ) : (
                      plans.map(plan => (
                        <motion.div 
                          layout 
                          key={`ai-${plan.id}`} 
                          className="bg-white p-6 md:p-8 rounded-3xl border border-black/10 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div className="flex-1 space-y-6">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <StatusBadge status={plan.status} />
                                  <span className="text-sm font-medium text-gray-400">{new Date(plan.created_at).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <InfoItem label="활용 AI" value={plan.ai_name} icon={<Cpu className="w-6 h-6 text-indigo-600" />} />
                                <InfoItem label="신청자" value={`${plan.user_name} (${plan.affiliation})`} icon={<User className="w-6 h-6 text-blue-600" />} />
                                <InfoItem label="예상 비용" value={`${plan.cost.toLocaleString()}원`} icon={<CreditCard className="w-6 h-6 text-emerald-600" />} />
                              </div>
                              <div className="space-y-3">
                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                  <FileText className="w-4 h-4" /> 상세 활용 계획
                                </p>
                                <p className="text-gray-800 text-base leading-relaxed bg-white p-6 rounded-2xl border-2 border-black/5 font-bold shadow-sm">{plan.plan_details}</p>
                              </div>
                            </div>
                            {plan.status === 'pending' && (
                              <div className="flex items-center">
                                <AdminActions onApprove={() => updateStatus('ai', plan.id, 'approved')} onReject={() => updateStatus('ai', plan.id, 'rejected')} />
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </section>

                {/* Class 101 Section */}
                <section>
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5" /> 클래스 101 신청 내역
                  </h3>
                  <div className="grid gap-4">
                    {classApps.length === 0 ? (
                      <div className="bg-white p-8 rounded-3xl border border-dashed border-gray-200 text-center text-gray-400">
                        내역이 없습니다.
                      </div>
                    ) : (
                      classApps.map(app => (
                        <motion.div 
                          layout 
                          key={`class-${app.id}`} 
                          className="bg-white p-6 md:p-8 rounded-3xl border border-black/10 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div className="flex-1 space-y-6">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <StatusBadge status={app.status} />
                                  <span className="text-sm font-medium text-gray-400">{new Date(app.created_at).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <InfoItem label="신청 강의" value={app.course_name} icon={<BookOpen className="w-6 h-6 text-violet-600" />} />
                                <InfoItem label="이메일" value={app.email} icon={<Mail className="w-6 h-6 text-gray-600" />} />
                                <InfoItem label="신청자" value={`${app.user_name} (${app.affiliation})`} icon={<User className="w-6 h-6 text-blue-600" />} />
                                <InfoItem label="희망 날짜" value={app.target_date} icon={<Calendar className="w-6 h-6 text-orange-600" />} />
                              </div>
                            </div>
                            {app.status === 'pending' && (
                              <div className="flex items-center">
                                <AdminActions onApprove={() => updateStatus('class', app.id, 'approved')} onReject={() => updateStatus('class', app.id, 'rejected')} />
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-black/5 text-center">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">© 2026 Seoul Fire GPT Club</p>
      </footer>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">관리자 인증</h3>
                  <p className="text-sm text-gray-500 mt-1">접근을 위해 인증 번호를 입력해주세요.</p>
                </div>
                <form onSubmit={verifyAdminPassword} className="w-full space-y-4">
                  <input 
                    autoFocus
                    type="password"
                    placeholder="인증 번호 입력"
                    className="w-full px-4 py-3 rounded-xl bg-[#f9f9f9] border border-transparent focus:border-black/10 focus:bg-white outline-none transition-all text-center text-lg tracking-widest"
                    value={adminPasswordInput}
                    onChange={e => setAdminPasswordInput(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button 
                      type="button"
                      onClick={() => setShowPasswordModal(false)}
                      className="flex-1 py-3 rounded-xl font-bold text-gray-400 hover:bg-gray-50 transition-all"
                    >
                      취소
                    </button>
                    <button 
                      disabled={loading}
                      type="submit"
                      className="flex-1 py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all disabled:opacity-50"
                    >
                      {loading ? '확인 중...' : '인증하기'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    approved: 'bg-emerald-600 text-white border-emerald-700 shadow-sm',
    rejected: 'bg-red-600 text-white border-red-700 shadow-sm',
    pending: 'bg-amber-500 text-white border-amber-600 shadow-sm'
  };
  const icons = {
    approved: <CheckCircle2 className="w-4 h-4" />,
    rejected: <XCircle className="w-4 h-4" />,
    pending: <Clock className="w-4 h-4" />
  };
  const labels = {
    approved: '승인 완료',
    rejected: '반려 처리',
    pending: '심사 중'
  };
  return (
    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 border-2 ${styles[status as keyof typeof styles]}`}>
      {icons[status as keyof typeof icons]}
      {labels[status as keyof typeof labels]}
    </span>
  );
}

function InfoItem({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="space-y-1.5 p-4 bg-gray-50 rounded-2xl border border-black/5">
      <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest">{label}</p>
      <p className="font-bold flex items-center gap-2.5 text-base text-black leading-tight">{icon} {value}</p>
    </div>
  );
}

function AdminActions({ onApprove, onReject }: { onApprove: () => void, onReject: () => void }) {
  return (
    <div className="flex md:flex-col gap-2">
      <button onClick={onApprove} className="flex-1 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold text-sm hover:bg-emerald-600 transition-all flex items-center justify-center gap-2">
        <CheckCircle2 className="w-4 h-4" /> 승인
      </button>
      <button onClick={onReject} className="flex-1 px-6 py-3 bg-white border border-red-100 text-red-500 rounded-2xl font-bold text-sm hover:bg-red-50 transition-all flex items-center justify-center gap-2">
        <XCircle className="w-4 h-4" /> 반려
      </button>
    </div>
  );
}
