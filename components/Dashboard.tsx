
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  CheckCircle2, Clock, AlertCircle, TrendingUp, Sparkles, User as UserIcon, Calendar
} from 'lucide-react';
import { Task, TaskStatus, AppState, User } from '../types';
import { TRANSLATIONS } from '../constants';
import { getPerformanceInsights } from '../services/geminiService';

interface DashboardProps {
  tasks: Task[];
  users: User[];
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, users, state }) => {
  const t = TRANSLATIONS[state.language];
  const isRtl = state.language === 'ar';
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchUser = selectedEmployeeId === "all" || task.assignedTo === selectedEmployeeId;
      const matchDate = task.assignedDate === selectedDate;
      return matchUser && matchDate;
    });
  }, [tasks, selectedEmployeeId, selectedDate]);

  const stats = useMemo(() => {
    const total = filteredTasks.length;
    const completed = filteredTasks.filter(t => t.status === TaskStatus.COMPLETED || t.completionPercentage >= 100).length;
    const incomplete = total - completed;
    const avg = total > 0 ? (filteredTasks.reduce((acc, curr) => acc + curr.completionPercentage, 0) / total) : 0;
    return { total, completed, incomplete, avg };
  }, [filteredTasks]);

  const pieData = [
    { name: t.completed, value: stats.completed },
    { name: t.incompleteTasks, value: stats.incomplete },
  ];

  const getTaskColor = (task: Task) => {
    if (task.status === TaskStatus.COMPLETED || task.completionPercentage >= 100) return '#10b981';
    if (task.status === TaskStatus.IN_PROGRESS) return '#6366f1';
    return '#f43f5e';
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* Filters Area - Responsive */}
      <div className="bg-white p-3 md:p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center no-print">
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 flex-1">
          <UserIcon size={18} className="text-slate-400 shrink-0" />
          <select 
            value={selectedEmployeeId} 
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            className="bg-transparent text-sm font-bold focus:outline-none w-full"
          >
            <option value="all">{t.allEmployees}</option>
            {users.filter(u => u.role === 'WORKER').map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 flex-1">
          <Calendar size={18} className="text-slate-400 shrink-0" />
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-sm font-bold focus:outline-none w-full"
          />
        </div>
      </div>

      {/* Stats Cards - Adaptive Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <StatCard title={t.totalTasks} value={stats.total} icon={CheckCircle2} color="indigo" />
        <StatCard title={t.completedTasks} value={stats.completed} icon={TrendingUp} color="emerald" />
        <StatCard title={t.incompleteTasks} value={stats.incomplete} icon={AlertCircle} color="rose" />
        <StatCard title={t.avgCompletion} value={`${stats.avg.toFixed(0)}%`} icon={Clock} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        {/* Performance Overview Chart */}
        <div className="lg:col-span-8 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-2">
             <h3 className="text-base md:text-lg font-bold text-slate-800">{t.performance} Overview</h3>
             <div className="flex flex-wrap gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#10b981]"></div> {t.completed}</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#6366f1]"></div> {t.inProgress}</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#f43f5e]"></div> {t.notStarted}</div>
             </div>
          </div>
          <div className="h-60 md:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredTasks}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="title" hide={filteredTasks.length > 4} axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} unit="%" domain={[0, 100]} tick={{fontSize: 10}} />
                <Tooltip cursor={{fill: '#f8fafc', radius: 8}} />
                <Bar 
                  name={t.percentage} 
                  dataKey="completionPercentage" 
                  radius={[4, 4, 0, 0]}
                  minPointSize={10}
                >
                  {filteredTasks.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getTaskColor(entry)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Circular Achievement Rate */}
        <div className="lg:col-span-4 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-base md:text-lg font-bold mb-6 text-slate-800">{t.avgCompletion}</h3>
          <div className="h-64 flex flex-col items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="85%"
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f43f5e" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-2xl md:text-4xl font-black text-slate-800">{stats.avg.toFixed(0)}%</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{isRtl ? 'الإنجاز' : 'Efficiency'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }: any) => {
  const colorMap: any = {
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
  };
  return (
    <div className={`bg-white p-3 md:p-6 rounded-2xl shadow-sm border ${colorMap[color].split(' ')[2]} flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-4`}>
      <div className="order-2 md:order-1">
        <p className="text-[9px] md:text-xs font-bold text-slate-400 mb-0.5 md:mb-1 uppercase tracking-wider line-clamp-1">{title}</p>
        <p className="text-xl md:text-3xl font-black text-slate-900">{value}</p>
      </div>
      <div className={`p-2.5 md:p-4 rounded-xl md:rounded-2xl shrink-0 order-1 md:order-2 ${colorMap[color].split(' ').slice(0, 2).join(' ')}`}>
        <Icon size={20} className="md:w-7 md:h-7" />
      </div>
    </div>
  );
};

export default Dashboard;
