
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Briefcase, 
  Users, 
  MapPin, 
  BarChart3, 
  Globe, 
  UserCircle2, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { UserRole, AppState } from '../types';
import { TRANSLATIONS } from '../constants';

interface LayoutProps {
  state: AppState;
  onLanguageToggle: () => void;
  onRoleChange: (role: UserRole) => void;
  children: React.ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
}

const COMPANY_LOGO_URL = "https://lh3.googleusercontent.com/d/118TgFzxxUDZxGl8RgfOXMRqmjPtkz_vi";

const Layout: React.FC<LayoutProps> = ({ 
  state, 
  onLanguageToggle, 
  onRoleChange, 
  children,
  activeView,
  setActiveView
}) => {
  const { language, currentUser } = state;
  const t = TRANSLATIONS[language];
  const isRtl = language === 'ar';
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.WORKER] },
    { id: 'tasks', label: t.tasks, icon: CheckSquare, roles: [UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.WORKER] },
    { id: 'projects', label: t.projects, icon: Briefcase, roles: [UserRole.ADMIN, UserRole.SUPERVISOR] },
    { id: 'users', label: t.users, icon: Users, roles: [UserRole.ADMIN] },
    { id: 'locations', label: t.locations, icon: MapPin, roles: [UserRole.ADMIN] },
    { id: 'reports', label: t.reports, icon: BarChart3, roles: [UserRole.ADMIN, UserRole.SUPERVISOR] },
  ].filter(item => item.roles.includes(currentUser.role));

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center overflow-hidden p-1 shadow-lg shadow-indigo-500/20">
            <img src={COMPANY_LOGO_URL} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <span className="font-bold tracking-tight">ProTrack</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-slate-800 rounded-lg">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300" onClick={closeSidebar} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 ${isRtl ? 'right-0' : 'left-0'} z-40 w-64 bg-slate-900 text-white transform transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full')} flex flex-col border-r border-white/5`}>
        <div className="p-6 hidden md:flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-[1rem] flex items-center justify-center overflow-hidden p-1.5 shadow-xl shadow-indigo-500/10">
            <img src={COMPANY_LOGO_URL} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight block">ProTrack</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Enterprise</span>
          </div>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveView(item.id); closeSidebar(); }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
                activeView === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} className={`transition-transform duration-200 group-hover:scale-110 ${activeView === item.id ? 'text-white' : 'text-slate-500'}`} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 bg-slate-800/20 m-4 rounded-2xl border border-white/5 no-print">
          <p className="text-[9px] text-slate-500 uppercase font-black mb-3 tracking-[0.2em]">Role Simulator</p>
          <div className="flex flex-col gap-1.5">
            {[UserRole.ADMIN, UserRole.SUPERVISOR, UserRole.WORKER].map(r => (
              <button 
                key={r} 
                onClick={() => { onRoleChange(r); closeSidebar(); }} 
                className={`text-[9px] p-2 rounded-lg font-black transition-all ${currentUser.role === r ? 'bg-indigo-500 text-white shadow-md' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-white'}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="h-16 md:h-20 bg-white border-b border-slate-100 flex items-center justify-between px-4 md:px-10 flex-shrink-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            <div className={`w-1 h-8 rounded-full bg-indigo-600 hidden md:block`} />
            <h2 className="text-lg md:text-2xl font-black text-slate-900 truncate tracking-tight">
              {menuItems.find(m => m.id === activeView)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-2 md:gap-8">
            <button 
              onClick={onLanguageToggle}
              className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[10px] md:text-xs font-black transition-all group"
            >
              <Globe size={16} className="text-slate-400 group-hover:text-indigo-600" />
              <span className="hidden sm:inline text-slate-700">{language === 'en' ? 'العربية' : 'English'}</span>
              <span className="sm:hidden text-slate-700">{language === 'en' ? 'AR' : 'EN'}</span>
            </button>

            <div className="h-10 w-px bg-slate-100 hidden sm:block" />

            <div className="flex items-center gap-3 md:gap-4">
              <div className="text-right hidden lg:block">
                <p className="text-sm font-black text-slate-900 leading-none mb-1">{currentUser.name}</p>
                <p className="text-[10px] text-indigo-500 font-black uppercase tracking-widest">{currentUser.role}</p>
              </div>
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm overflow-hidden group hover:border-indigo-200 transition-all">
                <UserCircle2 size={32} className="group-hover:text-indigo-500 transition-colors" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-10 bg-slate-50/50">
          <div className="max-w-7xl mx-auto pb-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
