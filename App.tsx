
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  FileSpreadsheet, 
  GitMerge, 
  Diff, 
  BarChart3, 
  BrainCircuit, 
  Upload, 
  Trash2, 
  ArrowRight,
  Sun,
  Moon,
  Palette,
  LogOut,
  CloudCheck,
  History,
  FolderLock,
  ChevronDown,
  Check,
  User as UserIcon,
  ShieldCheck,
  Paintbrush,
  Sparkles
} from 'lucide-react';
import { ExcelData, TabType, User } from './types';
import FileUploader from './components/FileUploader';
import MergeView from './components/MergeView';
import CompareView from './components/CompareView';
import VisualizeView from './components/VisualizeView';
import AIInsights from './components/AIInsights';
import AuthScreen from './components/AuthScreen';
import { getUserDatasets, saveUserDatasets } from './services/storage';

type Theme = 'light' | 'dark' | 'vibrant';

interface VibrantAtmosphere {
  name: string;
  colors: [string, string, string];
}

const ATMOSPHERES: VibrantAtmosphere[] = [
  { name: 'Aurora', colors: ['#10b981', '#3b82f6', '#6366f1'] },
  { name: 'Deep Sea', colors: ['#0c4a6e', '#0284c7', '#38bdf8'] },
  { name: 'Cyberpunk', colors: ['#6366f1', '#a855f7', '#ec4899'] },
  { name: 'Solar Flare', colors: ['#f97316', '#ef4444', '#7c2d12'] },
  { name: 'Forest', colors: ['#064e3b', '#059669', '#10b981'] },
  { name: 'Midnight', colors: ['#1e1b4b', '#312e81', '#4338ca'] }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('upload');
  const [datasets, setDatasets] = useState<ExcelData[]>([]);
  const [mergedData, setMergedData] = useState<ExcelData | null>(null);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('f3d-theme') as Theme) || 'light');
  const [vibrantAtmosphere, setVibrantAtmosphere] = useState<VibrantAtmosphere>(() => {
    const saved = localStorage.getItem('f3d-atmosphere');
    return saved ? JSON.parse(saved) : ATMOSPHERES[2];
  });
  const [showSettings, setShowSettings] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  
  const [user, setUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (user) {
      getUserDatasets(user.id).then(savedData => {
        const sorted = (savedData || []).sort((a, b) => b.timestamp - a.timestamp);
        setDatasets(sorted);
      });
    } else {
      setDatasets([]);
      setMergedData(null);
    }
  }, [user]);

  useEffect(() => {
    if (user && datasets.length > 0) {
      setIsSyncing(true);
      saveUserDatasets(user.id, datasets).then(() => {
        setTimeout(() => setIsSyncing(false), 800);
      });
    }
  }, [datasets, user]);

  useEffect(() => {
    const body = document.body;
    body.className = `${theme}-theme`;
    localStorage.setItem('f3d-theme', theme);

    if (theme === 'vibrant') {
      body.style.setProperty('--vib-1', vibrantAtmosphere.colors[0]);
      body.style.setProperty('--vib-2', vibrantAtmosphere.colors[1]);
      body.style.setProperty('--vib-3', vibrantAtmosphere.colors[2]);
      localStorage.setItem('f3d-atmosphere', JSON.stringify(vibrantAtmosphere));
    }
  }, [theme, vibrantAtmosphere]);

  const handleFileUpload = (newData: ExcelData) => {
    setDatasets(prev => [newData, ...prev]);
  };

  const removeDataset = (id: string) => {
    setDatasets(prev => prev.filter(d => d.id !== id));
  };

  const saveToVault = (newData: ExcelData) => {
    setDatasets(prev => [newData, ...prev]);
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('upload');
    setShowSettings(false);
  };

  const tabs = [
    { id: 'upload', label: 'Dashboard', icon: Upload },
    { id: 'merge', label: 'Merge Engine', icon: GitMerge },
    { id: 'compare', label: 'Analysis', icon: Diff },
    { id: 'visualize', label: 'Analytics', icon: BarChart3 },
    { id: 'insights', label: 'AI Intel', icon: BrainCircuit },
  ];

  const sortedVault = useMemo(() => {
    return [...datasets].sort((a, b) => b.timestamp - a.timestamp);
  }, [datasets]);

  if (!user) {
    return <AuthScreen onLogin={setUser} theme={theme} onThemeChange={setTheme} />;
  }

  return (
    <div className="min-h-screen flex flex-col p-4 md:p-6 lg:p-8">
      <div className="bg-mesh"></div>
      
      {/* Tactical Header */}
      <header className="max-w-7xl mx-auto w-full glass-card rounded-full px-6 py-2 mb-10 sticky top-6 z-50 flex items-center justify-between shadow-2xl transition-all">
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <FileSpreadsheet className="text-white w-5 h-5" />
          </div>
          <div className="flex flex-col hidden sm:flex">
            <h1 className="text-sm font-black tracking-tighter text-primary">
              Fusion<span className="text-blue-500">3D</span>
            </h1>
            <span className="text-[8px] font-black uppercase text-emerald-500 flex items-center gap-1">
              <CloudCheck size={8} /> Matrix-Secured
            </span>
          </div>
        </div>
        
        <nav className="flex items-center gap-1 md:gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`relative flex items-center gap-2 px-3 py-2.5 rounded-full transition-all duration-300 group push-active ${
                activeTab === tab.id 
                  ? 'text-blue-500 font-bold bg-blue-500/5 shadow-inner' 
                  : 'text-secondary hover:text-primary hover:bg-black/5'
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.id ? 'scale-110' : ''} />
              <span className="hidden lg:inline text-[9px] font-black uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* User Hub with Consolidated Settings */}
        <div className="relative" ref={settingsRef}>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full transition-all duration-300 push-active shadow-md ${showSettings ? 'bg-blue-600 text-white shadow-blue-500/20' : 'bg-black/5 text-primary hover:bg-black/10'}`}
          >
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shadow-lg transition-transform ${showSettings ? 'bg-white text-blue-600 scale-110' : 'bg-indigo-600 text-white'}`}>
              {user.name[0]}
            </div>
            <span className="text-[10px] font-black max-w-[90px] truncate hidden sm:inline">{user.name}</span>
            <ChevronDown size={14} className={`transition-transform duration-500 ${showSettings ? 'rotate-180' : ''}`} />
          </button>

          {showSettings && (
            <div className="absolute right-0 mt-5 w-80 glass-card rounded-[2.5rem] shadow-2xl p-7 z-[100] animate-in slide-in-from-top-6 duration-300 overflow-hidden border-white/40">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                 <ShieldCheck size={120} />
              </div>

              <div className="flex flex-col gap-7 relative z-10">
                {/* Profile Identity */}
                <div className="flex items-center gap-4 pb-6 border-b border-black/5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-2xl text-white shadow-xl shadow-blue-500/20">
                    {user.name[0]}
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-black text-primary tracking-tight text-lg">{user.name}</p>
                    <p className="text-[9px] font-black uppercase text-secondary/60 tracking-widest">{user.email}</p>
                  </div>
                </div>

                {/* Theme Configuration */}
                <div className="space-y-4">
                  <label className="text-[9px] font-black uppercase tracking-[0.25em] text-secondary/40 flex items-center gap-2">
                    <Paintbrush size={10} /> Workspace Aesthetics
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-black/5 p-1.5 rounded-2xl neo-inset">
                    {[
                      {id: 'light', icon: Sun, color: 'text-blue-500'},
                      {id: 'dark', icon: Moon, color: 'text-yellow-500'},
                      {id: 'vibrant', icon: Palette, color: 'text-indigo-500'}
                    ].map((t) => (
                      <button 
                        key={t.id}
                        onClick={() => setTheme(t.id as Theme)}
                        className={`flex flex-col items-center gap-2 py-3.5 rounded-xl transition-all push-active menu-option ${theme === t.id ? 'bg-white shadow-xl ' + t.color : 'text-secondary hover:text-primary'}`}
                      >
                        <t.icon size={14} />
                        <span className="text-[8px] font-black uppercase tracking-widest">{t.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Atmosphere Selection for Vibrant Mode */}
                {theme === 'vibrant' && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-3 duration-500">
                    <label className="text-[9px] font-black uppercase tracking-[0.25em] text-secondary/40 flex items-center gap-2">
                       <Sparkles size={10} /> Atmosphere Gallery
                    </label>
                    <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1.5 custom-scrollbar">
                      {ATMOSPHERES.map(atm => (
                        <button
                          key={atm.name}
                          onClick={() => setVibrantAtmosphere(atm)}
                          className={`flex items-center gap-3 p-3 rounded-2xl transition-all border push-active menu-option ${vibrantAtmosphere.name === atm.name ? 'bg-indigo-50/50 border-indigo-200 text-indigo-700' : 'bg-black/5 border-transparent text-secondary'}`}
                        >
                          <div className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ background: `linear-gradient(135deg, ${atm.colors[0]}, ${atm.colors[1]})` }} />
                          <span className="text-[9px] font-black uppercase tracking-tight truncate">{atm.name}</span>
                          {vibrantAtmosphere.name === atm.name && <Check size={10} className="ml-auto" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* System Actions */}
                <div className="pt-2 space-y-3">
                  <button className="w-full flex items-center justify-between p-4 bg-black/5 text-primary rounded-2xl transition-all push-active menu-option">
                    <div className="flex items-center gap-3">
                      <ShieldCheck size={16} className="text-emerald-500" />
                      <span className="text-[10px] font-black uppercase tracking-wider">Account Security</span>
                    </div>
                    <ArrowRight size={12} className="opacity-40" />
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 p-4 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all push-active menu-option"
                  >
                    <LogOut size={16} />
                    <span className="text-[10px] font-black uppercase tracking-wider">Terminate Session</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full relative">
        <div className="transition-all duration-500 ease-out">
          {activeTab === 'upload' && (
            <div className="grid lg:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8">
              <div className="lg:col-span-8 space-y-10">
                <div className="glass-card p-12 rounded-[3.5rem] space-y-8 relative overflow-hidden group">
                  <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/10 blur-[100px] rounded-full"></div>
                  <div className="space-y-2 relative z-10">
                    <h2 className="text-5xl font-black text-primary tracking-tighter">Project Hub</h2>
                    <p className="text-secondary font-medium leading-relaxed max-w-xl text-lg">
                      Welcome back, {user.name.split(' ')[0]}. Load new matrices into your workspace.
                    </p>
                  </div>
                  <FileUploader onUpload={handleFileUpload} />
                </div>

                <div className="space-y-6">
                   <div className="flex items-center justify-between px-4">
                      <h3 className="text-xl font-black text-primary tracking-tight flex items-center gap-3">
                        <History size={20} className="text-blue-500" />
                        Historical Records
                      </h3>
                      <button className="text-[10px] font-black uppercase text-blue-500 tracking-[0.3em] hover:underline push-active">Sync Vault</button>
                   </div>
                   
                   <div className="grid sm:grid-cols-2 gap-6">
                      {sortedVault.length === 0 ? (
                        <div className="sm:col-span-2 neo-inset rounded-[3rem] p-24 flex flex-col items-center gap-5 text-secondary/20">
                           <FolderLock size={64} strokeWidth={1} />
                           <p className="font-black uppercase tracking-[0.5em] text-[11px]">No archived matrices detected</p>
                        </div>
                      ) : (
                        sortedVault.map((ds) => (
                          <div 
                            key={ds.id} 
                            onClick={() => {
                              if (ds.type === 'merged') setMergedData(ds);
                              setActiveTab('visualize');
                            }}
                            className="glass-card p-7 rounded-[2.5rem] hover-lift cursor-pointer relative overflow-hidden group flex flex-col gap-6 push-active"
                          >
                            <div className="flex items-center justify-between">
                               <div className={`p-4 rounded-2xl shadow-lg transition-transform group-hover:scale-110 ${ds.type === 'merged' ? 'bg-indigo-600 text-white' : 'bg-blue-100 text-blue-600'}`}>
                                 {ds.type === 'merged' ? <GitMerge size={22} /> : <FileSpreadsheet size={22} />}
                               </div>
                               <button 
                                onClick={(e) => { e.stopPropagation(); removeDataset(ds.id); }}
                                className="p-2.5 text-secondary/30 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 bg-black/5 rounded-full"
                               >
                                 <Trash2 size={16} />
                               </button>
                            </div>
                            <div>
                               <p className="font-black text-primary truncate text-lg tracking-tight">{ds.name}</p>
                               <div className="flex items-center gap-3 mt-3">
                                  <span className="text-[10px] font-black uppercase text-secondary/50 tracking-widest">{ds.data.length} Units</span>
                                  <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                  <span className="text-[10px] font-black uppercase text-blue-500 tracking-widest">
                                    {new Date(ds.timestamp).toLocaleDateString()}
                                  </span>
                               </div>
                            </div>
                          </div>
                        ))
                      )}
                   </div>
                </div>
              </div>
              
              <div className="lg:col-span-4 space-y-8">
                <h2 className="text-[10px] font-black text-secondary uppercase tracking-[0.35em] px-4 flex items-center justify-between">
                  Identity Vault Status
                  <span className="bg-blue-500 text-white text-[9px] px-2.5 py-0.5 rounded-full font-black shadow-lg shadow-blue-500/20">{datasets.length} Active</span>
                </h2>
                
                <div className="glass-card p-10 rounded-[3rem] bg-indigo-600 text-white shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                      <CloudCheck size={100} />
                   </div>
                   <div className="flex items-center gap-5 mb-8 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center font-black text-2xl shadow-inner border border-white/30">
                        {user.name[0]}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-black tracking-tight text-xl">{user.name}</p>
                        <p className="text-[10px] opacity-70 font-black uppercase tracking-widest">{user.email}</p>
                      </div>
                   </div>
                   <div className="space-y-3 relative z-10">
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest bg-white/10 p-5 rounded-2xl shadow-inner border border-white/10">
                         <span>Source Matrices</span>
                         <span className="bg-white/20 px-2 py-0.5 rounded-lg">{datasets.filter(d => d.type === 'source').length}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest bg-white/10 p-5 rounded-2xl shadow-inner border border-white/10">
                         <span>Report Clusters</span>
                         <span className="bg-white/20 px-2 py-0.5 rounded-lg">{datasets.filter(d => d.type === 'merged').length}</span>
                      </div>
                   </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={() => setActiveTab('merge')}
                    className="group flex items-center justify-center gap-4 w-full py-7 bg-slate-900 text-white rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.25em] hover:bg-blue-600 transition-all duration-500 shadow-2xl hover:shadow-blue-500/30 push-active"
                  >
                    Initiate Data Fusion <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'merge' && (
            <MergeView 
              datasets={datasets} 
              onSaveToVault={saveToVault}
              onMergeComplete={(data) => {
                setMergedData(data);
                setActiveTab('visualize');
              }} 
            />
          )}

          {activeTab === 'compare' && (
            <CompareView datasets={datasets} />
          )}

          {activeTab === 'visualize' && (
            <VisualizeView data={mergedData || (datasets.length > 0 ? datasets[0] : null)} />
          )}

          {activeTab === 'insights' && (
            <AIInsights datasets={datasets} mergedData={mergedData} />
          )}
        </div>
      </main>

      <footer className="py-16 text-center">
        <div className="inline-block glass-card px-10 py-4 rounded-full text-secondary text-[9px] font-black tracking-[0.4em] uppercase opacity-60">
          Precision Data Fusion Laboratory &bull; Secure Environment v3.0
        </div>
      </footer>
    </div>
  );
};

export default App;
