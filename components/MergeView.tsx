
import React, { useState } from 'react';
import { ExcelData } from '../types';
import { Layers, Check, Info, LayoutGrid, Zap, Download, BarChart3, ArrowRight, FileSpreadsheet, FileText, Save } from 'lucide-react';

declare const XLSX: any;

interface MergeViewProps {
  datasets: ExcelData[];
  onMergeComplete: (data: ExcelData) => void;
  onSaveToVault: (data: ExcelData) => void;
}

const MergeView: React.FC<MergeViewProps> = ({ datasets, onMergeComplete, onSaveToVault }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mergeType, setMergeType] = useState<'append' | 'join'>('append');
  const [joinKey, setJoinKey] = useState<string>('');
  const [fusionResult, setFusionResult] = useState<ExcelData | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const commonColumns = datasets.length > 0 
    ? datasets[0].columns.filter(col => datasets.every(ds => ds.columns.includes(col)))
    : [];

  const handleToggle = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleMerge = () => {
    const toMerge = datasets.filter(ds => selectedIds.includes(ds.id));
    if (toMerge.length < 2) return;

    let mergedData: any[] = [];
    let mergedColumns: string[] = [];

    if (mergeType === 'append') {
      mergedColumns = Array.from(new Set(toMerge.flatMap(ds => ds.columns)));
      mergedData = toMerge.flatMap(ds => ds.data);
    } else {
      if (!joinKey) return;
      const [first, ...rest] = toMerge;
      mergedData = [...first.data];
      mergedColumns = [...first.columns];
      rest.forEach(ds => {
        mergedData = mergedData.map(row => {
          const match = ds.data.find(d => d[joinKey] === row[joinKey]);
          return match ? { ...row, ...match } : row;
        });
        ds.columns.forEach(col => { if (!mergedColumns.includes(col)) mergedColumns.push(col); });
      });
    }

    setFusionResult({
      id: 'merged-' + Date.now(),
      name: `Fusion Report: ${toMerge.length} Matrices`,
      data: mergedData,
      columns: mergedColumns,
      timestamp: Date.now(),
      type: 'merged'
    });
  };

  const handleDownload = (format: 'xlsx' | 'csv') => {
    if (!fusionResult) return;
    const ws = XLSX.utils.json_to_sheet(fusionResult.data);
    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Fused_Data");
      XLSX.writeFile(wb, `${fusionResult.name}.xlsx`);
    } else {
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `${fusionResult.name}.csv`);
      link.click();
    }
  };

  const handleSaveResult = () => {
    if (fusionResult) {
      onSaveToVault(fusionResult);
      setIsSaved(true);
    }
  };

  if (fusionResult) {
    return (
      <div className="flex items-center justify-center py-20 animate-in zoom-in duration-500">
        <div className="glass-card p-12 rounded-[3.5rem] shadow-2xl border-white/20 text-center space-y-8 max-w-xl w-full relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 animate-pulse"></div>
          <div className="flex justify-center">
            <div className="bg-emerald-500 text-white p-6 rounded-[2rem] shadow-2xl shadow-emerald-500/30 animate-bounce">
              <Check size={48} strokeWidth={3} />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-primary tracking-tighter">Fusion Successful</h2>
            <p className="text-secondary font-medium uppercase tracking-widest text-[10px]">Matrix Reconstructed: {fusionResult.data.length} records mapped</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
             <button onClick={() => handleDownload('xlsx')} className="group flex flex-col items-center gap-3 p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] hover:bg-emerald-500/20 transition-all hover-lift push-active">
               <FileSpreadsheet size={32} className="text-emerald-500" />
               <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">Excel Report</span>
             </button>
             <button onClick={() => handleDownload('csv')} className="group flex flex-col items-center gap-3 p-6 bg-blue-500/10 border border-blue-500/20 rounded-[2rem] hover:bg-blue-500/20 transition-all hover-lift push-active">
               <FileText size={32} className="text-blue-500" />
               <span className="text-[10px] font-black uppercase text-blue-600 tracking-widest">CSV Stream</span>
             </button>
          </div>

          <div className="flex flex-col gap-3">
            <button 
              disabled={isSaved}
              onClick={handleSaveResult}
              className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-4 transition-all shadow-xl push-active ${
                isSaved ? 'bg-emerald-500/20 text-emerald-600 cursor-not-allowed' : 'bg-white border border-slate-200 text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Save size={18} /> {isSaved ? 'Secured in Vault' : 'Save as Project'}
            </button>
            <button 
              onClick={() => onMergeComplete(fusionResult)}
              className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-4 hover:bg-blue-600 transition-all shadow-xl push-active"
            >
              Go to Visual Analytics <BarChart3 size={20} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row gap-10 items-start">
        <div className="flex-1 w-full space-y-6">
          <div className="px-4">
            <h2 className="text-4xl font-black text-primary tracking-tighter flex items-center gap-4">
              <div className="bg-blue-600 p-3 rounded-[1.5rem] shadow-xl shadow-blue-500/20">
                <Layers className="text-white" size={28} />
              </div>
              Staging Env
            </h2>
            <p className="text-secondary mt-3 font-semibold text-lg">Select data streams for synchronization.</p>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-6">
            {datasets.map(ds => (
              <div 
                key={ds.id}
                onClick={() => handleToggle(ds.id)}
                className={`p-8 rounded-[2.5rem] border-2 transition-all duration-300 cursor-pointer flex flex-col gap-5 relative overflow-hidden hover-lift push-active ${
                  selectedIds.includes(ds.id) 
                    ? 'border-blue-500 bg-blue-500/10 shadow-2xl shadow-blue-500/20' 
                    : 'border-white/20 glass-card hover:border-blue-500/30'
                }`}
              >
                {selectedIds.includes(ds.id) && (
                   <div className="absolute top-6 right-6 bg-blue-600 text-white p-1 rounded-full animate-in zoom-in duration-300 shadow-lg shadow-blue-500/40">
                     <Check size={16} />
                   </div>
                )}
                <div className={`p-5 rounded-2xl w-fit transition-all shadow-lg ${selectedIds.includes(ds.id) ? 'bg-blue-600 text-white' : 'bg-black/5 text-secondary'}`}>
                  <LayoutGrid size={28} />
                </div>
                <div>
                  <p className="font-black text-primary text-xl tracking-tight leading-none">{ds.name}</p>
                  <p className="text-xs uppercase font-black text-secondary/60 tracking-[0.2em] mt-3">{ds.data.length} entries</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full lg:w-[400px]">
          <div className="glass-card p-10 rounded-[3rem] sticky top-32 shadow-2xl">
            <h3 className="font-black text-2xl mb-10 tracking-tighter text-primary">Fusion Matrix</h3>
            
            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-secondary tracking-[0.3em] uppercase">Architecture</label>
                <div className="grid grid-cols-2 gap-3 p-2 bg-black/5 rounded-[1.5rem] shadow-inner">
                  <button onClick={() => setMergeType('append')} className={`py-4 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all push-active ${mergeType === 'append' ? 'bg-white text-blue-600 shadow-xl' : 'text-secondary hover:text-primary'}`}>Append</button>
                  <button onClick={() => setMergeType('join')} className={`py-4 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all push-active ${mergeType === 'join' ? 'bg-white text-blue-600 shadow-xl' : 'text-secondary hover:text-primary'}`}>Join</button>
                </div>
              </div>

              {mergeType === 'join' && (
                <div className="animate-in slide-in-from-top-4 duration-500 space-y-4">
                  <label className="text-[10px] font-black text-secondary tracking-[0.3em] uppercase">Primary Index</label>
                  <select 
                    value={joinKey}
                    onChange={(e) => setJoinKey(e.target.value)}
                    className="w-full p-5 bg-black/5 rounded-2xl text-sm font-bold shadow-inner focus:ring-4 focus:ring-blue-500/20 outline-none appearance-none border-none text-primary"
                  >
                    <option value="" className="bg-slate-900">Select Identity...</option>
                    {commonColumns.map(col => <option key={col} value={col} className="bg-slate-900">{col}</option>)}
                  </select>
                </div>
              )}

              <div className="pt-8 border-t border-black/5">
                <button 
                  disabled={selectedIds.length < 2 || (mergeType === 'join' && !joinKey)}
                  onClick={handleMerge}
                  className="w-full group py-6 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-700 transition-all duration-300 disabled:opacity-30 shadow-2xl shadow-blue-500/40 flex items-center justify-center gap-4 push-active"
                >
                  <Zap size={20} className="text-yellow-300 group-hover:animate-pulse" />
                  Fuse Arrays
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MergeView;
