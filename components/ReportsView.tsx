
import React, { useMemo, useState, useRef } from 'react';
import { 
  User as UserIcon, Printer, X, Image as ImageIcon,
  TrendingUp, BarChart3, Clock, AlertCircle, CheckCircle2, Eye,
  BadgeCheck
} from 'lucide-react';
import { Task, AppState, UserRole, TaskStatus, User } from '../types';
import { TRANSLATIONS } from '../constants';
import { toPng } from 'html-to-image';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

interface ReportsViewProps {
  tasks: Task[];
  users: User[];
  state: AppState;
}

const COMPANY_LOGO_URL = "https://lh3.googleusercontent.com/d/118TgFzxxUDZxGl8RgfOXMRqmjPtkz_vi";

const ReportsView: React.FC<ReportsViewProps> = ({ tasks, users, state }) => {
  const t = TRANSLATIONS[state.language];
  const isRtl = state.language === 'ar';
  const reportRef = useRef<HTMLDivElement>(null);
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [reportPeriod, setReportPeriod] = useState<'day' | 'month'>('day');
  const [filterDate, setFilterDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const getStatusInfo = (task: Task) => {
    if (task.status === TaskStatus.COMPLETED || task.completionPercentage >= 100) {
      return { label: t.completed, color: '#10b981', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', icon: <CheckCircle2 size={14} /> };
    }
    if (task.status === TaskStatus.IN_PROGRESS) {
      return { label: t.inProgress, color: '#6366f1', bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', icon: <Clock size={14} /> };
    }
    return { label: t.notStarted, color: '#f43f5e', bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200', icon: <AlertCircle size={14} /> };
  };

  const filteredTasksForReport = useMemo(() => {
    if (!selectedEmployeeId) return [];
    return tasks.filter(task => {
      const isUser = task.assignedTo === selectedEmployeeId;
      const taskDate = new Date(task.assignedDate);
      const filterDateObj = new Date(filterDate);
      if (reportPeriod === 'day') {
        return isUser && task.assignedDate === filterDate;
      } else {
        return isUser && 
               taskDate.getMonth() === filterDateObj.getMonth() && 
               taskDate.getFullYear() === filterDateObj.getFullYear();
      }
    });
  }, [tasks, selectedEmployeeId, reportPeriod, filterDate]);

  const reportData = useMemo(() => {
    return users.filter(u => u.role === UserRole.WORKER).map(user => {
      const userTasks = tasks.filter(t => t.assignedTo === user.id);
      const completed = userTasks.filter(t => t.status === TaskStatus.COMPLETED || t.completionPercentage >= 100).length;
      const completionRate = userTasks.length > 0 ? (userTasks.reduce((acc, curr) => acc + curr.completionPercentage, 0) / userTasks.length) : 0;
      return { ...user, total: userTasks.length, completed, completionRate };
    });
  }, [tasks, users]);

  const selectedEmployeeData = useMemo(() => {
    if (!selectedEmployeeId) return null;
    const emp = users.find(u => u.id === selectedEmployeeId);
    if (!emp) return null;
    const completed = filteredTasksForReport.filter(t => t.status === TaskStatus.COMPLETED || t.completionPercentage >= 100).length;
    const avg = filteredTasksForReport.length > 0 
      ? filteredTasksForReport.reduce((acc, curr) => acc + curr.completionPercentage, 0) / filteredTasksForReport.length 
      : 0;
    return { ...emp, total: filteredTasksForReport.length, completed, avg };
  }, [selectedEmployeeId, users, filteredTasksForReport]);

  const exportAsImage = async (ref: React.RefObject<HTMLDivElement>, fileName: string) => {
    if (!ref.current) return;
    
    const btn = document.activeElement as HTMLButtonElement;
    const originalContent = btn?.innerHTML;
    if (btn) btn.innerHTML = isRtl ? 'جاري التحويل...' : 'Processing...';

    try {
      const dataUrl = await toPng(ref.current, { 
        cacheBust: true, 
        backgroundColor: '#ffffff',
        pixelRatio: 3, 
        width: 1240, // عرض A4 القياسي لضمان التناسق
        filter: (node: any) => {
          if (node.tagName === 'LINK' || node.tagName === 'STYLE') {
            try {
              if (node.sheet && !node.sheet.cssRules) return false;
            } catch (e) {
              return false;
            }
          }
          return true;
        },
        style: {
          width: '1240px',
          height: 'auto',
          margin: '0',
          padding: '0',
          display: 'block',
          overflow: 'visible',
          transform: 'none'
        }
      });
      
      const link = document.createElement('a');
      link.download = `${fileName}_Official_Performance_Report.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) { 
      console.error('Export failed', err);
      alert(isRtl ? 'فشل التصدير. يرجى تجربة خيار الطباعة.' : 'Export failed. Please try the Print option.');
    } finally {
      if (btn) btn.innerHTML = originalContent;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 no-print">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex items-center justify-center p-2 shrink-0">
            <img src={COMPANY_LOGO_URL} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">{t.reports}</h2>
            <p className="text-slate-500 text-[10px] md:text-sm font-medium">{isRtl ? 'إحصائيات الأداء والإنتاجية الرسمية للمؤسسة' : 'Official Performance Analytics'}</p>
          </div>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-black rounded-2xl hover:bg-slate-50 transition-all shadow-sm active:scale-95">
            <Printer size={18} /> {isRtl ? 'طباعة' : 'Print'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[600px]" dir={isRtl ? 'rtl' : 'ltr'}>
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 md:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.users}</th>
                <th className="px-6 md:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{isRtl ? 'الكفاءة' : 'Efficiency'}</th>
                <th className="px-6 md:px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest no-print text-center">{isRtl ? 'عرض' : 'View'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.map((row) => (
                <tr key={row.id} className="hover:bg-indigo-50/30 transition-all duration-200 group">
                  <td className="px-6 md:px-8 py-5">
                    <div className="flex items-center gap-3 md:gap-4 justify-end">
                      <div className="text-right">
                        <p className="text-sm md:text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{row.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{row.jobTitle}</p>
                      </div>
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 group-hover:bg-indigo-50 transition-all">
                        <UserIcon size={20} />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 md:px-8 py-5">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-sm font-black text-slate-900">{row.completionRate.toFixed(0)}%</span>
                      <div className="w-24 md:w-40 bg-slate-100 h-2 rounded-full overflow-hidden shadow-inner border border-slate-200/50">
                        <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${row.completionRate}%`, backgroundColor: row.completionRate >= 100 ? '#10b981' : row.completionRate > 0 ? '#6366f1' : '#f43f5e' }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 md:px-8 py-5 no-print text-center">
                    <button onClick={() => setSelectedEmployeeId(row.id)} className="p-2.5 bg-white border border-slate-200 text-indigo-600 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-90">
                      <Eye size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedEmployeeId && selectedEmployeeData && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-2xl z-[100] flex flex-col no-print" onClick={() => setSelectedEmployeeId(null)}>
          <div className="p-4 md:p-6 border-b border-slate-800/50 flex flex-col sm:flex-row justify-between items-center bg-slate-900/80 backdrop-blur-md sticky top-0 z-[110] gap-4 w-full">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex bg-white/10 p-1 rounded-2xl border border-white/10 shadow-sm flex-1 sm:flex-none">
                <button onClick={() => setReportPeriod('day')} className={`flex-1 sm:flex-none px-4 md:px-6 py-2 rounded-xl text-[10px] md:text-xs font-black transition-all ${reportPeriod === 'day' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>يومي</button>
                <button onClick={() => setReportPeriod('month')} className={`flex-1 sm:flex-none px-4 md:px-6 py-2 rounded-xl text-[10px] md:text-xs font-black transition-all ${reportPeriod === 'month' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>شهري</button>
              </div>
              <input type={reportPeriod === 'day' ? 'date' : 'month'} value={filterDate.substring(0, reportPeriod === 'day' ? 10 : 7)} onChange={(e) => setFilterDate(e.target.value)} className="px-4 py-2 rounded-2xl border border-white/10 bg-white/5 text-xs md:text-sm font-black text-white outline-none w-full sm:w-auto focus:border-indigo-500" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button onClick={(e) => { e.stopPropagation(); exportAsImage(reportRef, selectedEmployeeData.name); }} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs md:text-sm font-black hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all active:scale-95">
                <ImageIcon size={18} /> تصدير PNG (A4)
              </button>
              <button onClick={() => setSelectedEmployeeId(null)} className="p-3 hover:bg-rose-500/20 text-white/50 hover:text-rose-500 rounded-2xl transition-all"><X size={24} /></button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-0 sm:p-4 md:p-12" onClick={(e) => e.stopPropagation()}>
            {/* الحاوية الرئيسية بمقاس A4 دقيق لضمان التوسيط */}
            <div ref={reportRef} className="bg-white shadow-2xl mx-auto overflow-hidden border border-slate-100" style={{ width: '1240px', minHeight: '1754px', boxSizing: 'border-box' }}>
              <div className="p-16 bg-white flex flex-col h-full space-y-12" dir={isRtl ? 'rtl' : 'ltr'}>
                
                {/* الرأس الفاخر (Header) */}
                <div className="flex justify-between items-start gap-12 border-b-[8px] border-[#37a69b]/10 pb-12">
                  <div className="flex items-center gap-8">
                    <div className="w-32 h-32 bg-white rounded-[2.5rem] p-4 shadow-xl border border-slate-100 flex items-center justify-center shrink-0">
                      <img src={COMPANY_LOGO_URL} alt="Logo" className="w-full h-full object-contain" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[#37a69b] font-black text-5xl leading-none tracking-tighter italic">رمز الإبداع</p>
                      <p className="text-slate-400 font-black uppercase text-xs tracking-[0.4em] opacity-60">High-Performance Enterprise Unit</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-900 text-white px-12 py-10 rounded-[3rem] shadow-2xl relative overflow-hidden group min-w-[400px]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                    <p className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                       <BadgeCheck size={18} /> وثيقة أداء الموظف الرسمية
                    </p>
                    <h2 className="text-3xl font-black mb-1 leading-tight">{selectedEmployeeData.name}</h2>
                    <p className="text-slate-400 text-base font-bold opacity-80 italic">{selectedEmployeeData.jobTitle} • ID: {selectedEmployeeData.employeeId}</p>
                  </div>
                </div>

                {/* صناديق الإحصائيات (Metrics) */}
                <div className="grid grid-cols-3 gap-10">
                  <StatReportBox icon={BarChart3} label="إجمالي المهام المسندة" value={selectedEmployeeData.total} color="indigo" />
                  <StatReportBox icon={CheckCircle2} label="المهام المنجزة كلياً" value={selectedEmployeeData.completed} color="emerald" />
                  <StatReportBox icon={TrendingUp} label="معدل الكفاءة العام" value={`${selectedEmployeeData.avg.toFixed(0)}%`} color="amber" />
                </div>

                {/* الرسم البياني المتناغم (Harmonious Chart) */}
                {filteredTasksForReport.length > 0 && (
                  <div className="bg-white p-12 rounded-[3.5rem] border-4 border-slate-50 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-emerald-500 to-amber-500" />
                    <div className="flex justify-between items-center mb-12">
                      <h3 className="text-2xl font-black text-slate-900 border-r-[14px] border-[#37a69b] pr-6">مؤشر التقدم التشغيلي</h3>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none mb-1">فترة التقرير</p>
                        <p className="text-base font-black text-indigo-600">{reportPeriod === 'day' ? filterDate : filterDate.substring(0, 7)}</p>
                      </div>
                    </div>
                    
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={filteredTasksForReport} margin={{ top: 30, right: 30, left: 20, bottom: 20 }} barGap={20}>
                          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" opacity={0.6} />
                          <XAxis dataKey="title" hide />
                          <YAxis 
                            domain={[0, 100]} 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fontSize: 12, fontWeight: 900, fill: '#64748b'}} 
                            width={40}
                          />
                          <Tooltip cursor={{fill: 'rgba(55, 166, 155, 0.03)', radius: 15}} />
                          <Bar 
                            dataKey="completionPercentage" 
                            radius={[12, 12, 0, 0]} 
                            barSize={60}
                            animationDuration={1500}
                          >
                            {filteredTasksForReport.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={getStatusInfo(entry).color} />
                            ))}
                            <LabelList 
                              dataKey="completionPercentage" 
                              position="top" 
                              formatter={(v: number) => `${v}%`} 
                              style={{fontSize: 14, fontWeight: 900, fill: '#1e293b'}} 
                              offset={12}
                            />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* سجل المهام التفصيلي (Grid View) */}
                <div className="flex-1 space-y-12">
                  <div className="flex justify-between items-end border-b-4 border-slate-50 pb-8 mb-4">
                     <h3 className="text-3xl font-black text-slate-900">تفاصيل النشاط الميداني</h3>
                     <p className="text-slate-400 font-bold italic">قائمة المهام والمسؤوليات المسجلة</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-10">
                    {filteredTasksForReport.map(task => {
                      const info = getStatusInfo(task);
                      return (
                        <div key={task.id} className="p-10 bg-slate-50/50 rounded-[3rem] border border-slate-100 relative group overflow-hidden transition-all hover:bg-white hover:shadow-xl">
                          <div className="absolute top-0 right-0 w-3 h-full" style={{ backgroundColor: info.color }} />
                          <div className="flex justify-between items-start mb-6">
                              <h4 className="text-2xl font-black text-slate-900 leading-tight pr-4">{task.title}</h4>
                              <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl border text-[11px] font-black ${info.bg} ${info.text} border-${info.color} shadow-sm uppercase shrink-0`}>
                                {info.icon} {info.label}
                              </div>
                          </div>
                          <p className="text-slate-500 text-base mb-10 line-clamp-3 font-medium leading-relaxed italic opacity-90 border-r-4 border-slate-200 pr-4">"{task.description}"</p>
                          
                          <div className="flex justify-between items-end pt-8 border-t border-slate-200/50">
                            <div className="space-y-1">
                              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">تاريخ الاستحقاق النهائي</p>
                              <p className="text-sm font-black text-slate-800">{task.deadline}</p>
                            </div>
                            <div className="text-right">
                              <div className="flex items-baseline justify-end gap-1 mb-2">
                                <span className="text-3xl font-black text-slate-900">{task.completionPercentage}</span>
                                <span className="text-sm font-bold text-slate-400">%</span>
                              </div>
                              <div className="w-48 h-3.5 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                                <div className="h-full rounded-full transition-all duration-1000 shadow-sm" style={{ width: `${task.completionPercentage}%`, backgroundColor: info.color }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* تذييل الصفحة (Footer) */}
                <div className="mt-auto pt-12 border-t-[6px] border-slate-50 flex justify-between items-center pb-10">
                   <div className="flex items-center gap-8">
                      <div className="w-24 h-24 bg-white rounded-3xl p-4 shadow-xl border border-slate-50">
                         <img src={COMPANY_LOGO_URL} alt="Footer Logo" className="w-full h-full object-contain grayscale opacity-30" />
                      </div>
                      <div>
                        <p className="text-slate-900 font-black text-xl leading-tight">برو تراك إنتربرايز - ProTrack Enterprise</p>
                        <p className="text-xs text-slate-400 font-bold opacity-70 tracking-[0.3em] uppercase">Secured Performance Management Environment</p>
                      </div>
                   </div>
                   <div className="text-right space-y-2">
                      <div className="flex items-center justify-end gap-2 text-slate-300">
                        <BadgeCheck size={16} />
                        <p className="font-black text-[11px] uppercase tracking-[0.4em]">وثيقة أصلية ومعتمدة</p>
                      </div>
                      <p className="text-slate-900 font-black text-sm">#REF-{Math.floor(1000000 + Math.random() * 9000000)} • {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US')}</p>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatReportBox = ({ icon: Icon, label, value, color }: any) => {
  const colors: any = { indigo: "bg-indigo-600", emerald: "bg-emerald-500", amber: "bg-amber-500" };
  
  return (
    <div className="p-10 bg-white border border-slate-100 rounded-[3rem] shadow-sm flex items-center gap-8 group hover:shadow-xl transition-all duration-300">
      <div className={`p-6 rounded-[2rem] ${colors[color]} text-white shadow-2xl group-hover:scale-105 transition-transform shrink-0`}><Icon size={32} /></div>
      <div className="min-w-0 space-y-1">
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest leading-none truncate">{label}</p>
        <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{value}</p>
      </div>
    </div>
  );
};

export default ReportsView;
