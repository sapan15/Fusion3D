
import React, { useState } from 'react';
import { ExcelData } from '../types';
import { analyzeDataset } from '../services/gemini';
import { Sparkles, Loader2, BookOpen, Fingerprint } from 'lucide-react';

interface AIInsightsProps {
  datasets: ExcelData[];
  mergedData: ExcelData | null;
}

const AIInsights: React.FC<AIInsightsProps> = ({ datasets, mergedData }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedDsId, setSelectedDsId] = useState<string>(mergedData?.id || datasets[0]?.id || '');

  const generate = async () => {
    const target = mergedData?.id === selectedDsId ? mergedData : datasets.find(d => d.id === selectedDsId);
    if (!target) return;
    setLoading(true);
    const result = await analyzeDataset(target.data, target.columns);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-10 md:p-14 text-white shadow-2xl border border-white/10 group">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-blue-600/20 blur-[100px] rounded-full group-hover:bg-indigo-600/30 transition-colors duration-1000"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-purple-600/20 blur-[100px] rounded-full"></div>
        
        <div className="relative flex flex-col lg:flex-row gap-10 items-center justify-between">
          <div className="space-y-6 flex-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-black tracking-widest uppercase">
              <Fingerprint size={14} /> Core Intelligence Active
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">
              Synthetic <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">Insights</span> Engine
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed max-w-lg font-medium">
              Deploy the Gemini-3 neural processor to dissect multi-dimensional data patterns and reveal hidden operational trends.
            </p>
          </div>
          
          <div className="glass-card bg-white/5 border-white/10 p-8 rounded-3xl backdrop-blur-3xl w-full lg:w-96 flex flex-col gap-4 shadow-2xl shadow-black/20">
            <label className="text-xs font-black text-slate-500 tracking-widest uppercase">Target Stream</label>
            <select 
              value={selectedDsId}
              onChange={(e) => setSelectedDsId(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
            >
              {mergedData && <option value={mergedData.id} className="bg-slate-900">Fused Analytics Pool</option>}
              {datasets.map(ds => <option key={ds.id} value={ds.id} className="bg-slate-900">{ds.name}</option>)}
            </select>
            <button 
              onClick={generate}
              disabled={loading || datasets.length === 0}
              className="mt-2 relative w-full group overflow-hidden bg-white text-slate-900 py-5 rounded-2xl font-black text-sm tracking-tighter uppercase transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-indigo-100 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="relative flex items-center justify-center gap-3">
                {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} className="text-blue-600" />}
                Execute Pattern Extraction
              </span>
            </button>
          </div>
        </div>
      </div>

      {insight && (
        <div className="glass-card rounded-[2.5rem] p-10 md:p-14 shadow-2xl animate-in slide-in-from-bottom-12 duration-700 ease-out border-white relative">
          <div className="absolute top-8 right-10 text-slate-200">
            <BookOpen size={64} />
          </div>
          <div className="flex items-center gap-5 mb-10">
            <div className="bg-blue-600 text-white p-4 rounded-[1.5rem] shadow-xl shadow-blue-200">
              <Fingerprint size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Diagnostic Report</h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.2em]">Neural Output v4.2</p>
            </div>
          </div>
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium text-lg whitespace-pre-wrap selection:bg-blue-100 selection:text-blue-900">
            {insight}
          </div>
        </div>
      )}

      {!insight && !loading && (
        <div className="text-center py-20">
          <div className="inline-block p-10 rounded-full neo-inset mb-6 opacity-20">
            <Sparkles size={64} className="text-slate-300" />
          </div>
          <p className="text-slate-400 font-bold tracking-tight">System idle. Awaiting diagnostic trigger.</p>
        </div>
      )}
    </div>
  );
};

export default AIInsights;
