
import React from 'react';
import { Database, Download, Upload, ShieldCheck, History, Info } from 'lucide-react';
import { AppState, UserRole } from '../types';

interface SystemViewProps {
  state: AppState;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const SystemView: React.FC<SystemViewProps> = ({ state, onExport, onImport }) => {
  const isRtl = state.language === 'ar';
  const isAdmin = state.currentUser.role === UserRole.ADMIN;

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
        <ShieldCheck size={64} className="mb-4 opacity-20" />
        <h3 className="text-xl font-bold">وصول محدود</h3>
        <p>تحتاج لصلاحيات مدير النظام للوصول لهذه الواجهة.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-600/20">
            <Database size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">{isRtl ? 'إدارة البيانات والنظام' : 'System & Data Management'}</h2>
            <p className="text-slate-500 font-medium">{isRtl ? 'التحكم في النسخ الاحتياطي وأمن المعلومات' : 'Database backup and security controls'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-indigo-200 transition-all">
            <Download className="text-indigo-600 mb-4 group-hover:scale-110 transition-transform" size={32} />
            <h3 className="text-lg font-bold mb-2">{isRtl ? 'تصدير نسخة احتياطية' : 'Export Backup'}</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              {isRtl ? 'قم بتحميل كامل قاعدة البيانات الحالية (الموظفين، المهام، المشاريع) في ملف واحد بصيغة JSON.' : 'Download the entire database including tasks, users, and projects as a single JSON file.'}
            </p>
            <button 
              onClick={onExport}
              className="w-full py-3 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all"
            >
              {isRtl ? 'تحميل الملف' : 'Download JSON'}
            </button>
          </div>

          <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-emerald-200 transition-all">
            <Upload className="text-emerald-600 mb-4 group-hover:scale-110 transition-transform" size={32} />
            <h3 className="text-lg font-bold mb-2">{isRtl ? 'استعادة نسخة احتياطية' : 'Restore Backup'}</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              {isRtl ? 'رفع ملف نسخة احتياطية سابق لاستبدال البيانات الحالية. سيتم حذف البيانات الحالية نهائيًا.' : 'Upload a previously saved backup file. This will permanently overwrite current system data.'}
            </p>
            <label className="cursor-pointer block">
              <input type="file" accept=".json" onChange={onImport} className="hidden" />
              <div className="w-full py-3 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-emerald-600 hover:text-white hover:border-emerald-600 text-center transition-all">
                {isRtl ? 'اختر ملف للاستعادة' : 'Upload & Restore'}
              </div>
            </label>
          </div>
        </div>

        <div className="mt-8 p-6 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-4">
          <Info className="text-amber-500 flex-shrink-0" size={24} />
          <div>
            <h4 className="text-amber-800 font-bold mb-1">{isRtl ? 'تنبيه أمني' : 'Security Alert'}</h4>
            <p className="text-amber-700 text-sm leading-relaxed">
              {isRtl ? 'عملية الاستعادة ستقوم بمسح كافة البيانات الحالية. يرجى التأكد من أن الملف المرفوع متوافق مع نسخة النظام الحالية لتجنب فقدان البيانات.' : 'The restore process will wipe all current data. Ensure the backup file is compatible with the current system version to prevent data loss.'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <History className="text-slate-400" size={20} />
          <h3 className="text-lg font-bold text-slate-800">{isRtl ? 'سجل العمليات الأخير' : 'Recent System Activity'}</h3>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <p className="text-sm font-medium text-slate-600">{isRtl ? 'فحص تلقائي للنظام ناجح' : 'Automatic system health check success'}</p>
              </div>
              <span className="text-xs text-slate-400">منذ {i * 2} ساعة</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SystemView;
