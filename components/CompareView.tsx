
import React, { useState, useMemo, useEffect } from 'react';
import { ExcelData, ComparisonResult } from '../types';
// Added Check to the imports from lucide-react
import { Diff, ArrowRight, MinusCircle, PlusCircle, RefreshCw, Download, FileSpreadsheet, FileText, ChevronDown, AlertCircle, Check } from 'lucide-react';

declare const XLSX: any;

interface CompareViewProps {
  datasets: ExcelData[];
}

const CompareView: React.FC<CompareViewProps> = ({ datasets }) => {
  const [leftId, setLeftId] = useState<string>('');
  const [rightId, setRightId] = useState<string>('');
  const [compareKey, setCompareKey] = useState<string>('');
  const [showExportMenu, setShowExportMenu] = useState<string | null>(null);
  const [masterExportOpen, setMasterExportOpen] = useState(false);

  const left = datasets.find(d => d.id === leftId);
  const right = datasets.find(d => d.id === rightId);

  // Calculate common columns between selected datasets
  const commonColumns = useMemo(() => {
    if (!left || !right) return [];
    // Ensure we only compare unique sheets
    if (leftId === rightId) return [];
    return left.columns.filter(col => 
      right.columns.some(rCol => rCol.trim().toLowerCase() === col.trim().toLowerCase())
    );
  }, [left, right, leftId, rightId]);

  // Reactive Logic: Reset or Auto-select comparison key when common columns change
  useEffect(() => {
    if (commonColumns.length > 0) {
      // If current key is not in common columns, reset it
      if (!commonColumns.includes(compareKey)) {
        // If there's only one common column, auto-select it
        if (commonColumns.length === 1) {
          setCompareKey(commonColumns[0]);
        } else {
          setCompareKey('');
        }
      }
    } else {
      setCompareKey('');
    }
  }, [commonColumns]);

  const diff = useMemo((): ComparisonResult | null => {
    if (!left || !right || !compareKey || leftId === rightId) return null;

    const added: any[] = [];
    const removed: any[] = [];
    const changed: ComparisonResult['changed'] = [];

    // Normalizing keys to handle potential whitespace issues
    const leftMap = new Map(left.data.map(row => [String(row[compareKey]).trim(), row]));
    const rightMap = new Map(right.data.map(row => [String(row[compareKey]).trim(), row]));

    left.data.forEach(row => {
      const id = String(row[compareKey]).trim();
      const match = rightMap.get(id);
      if (!match) {
        removed.push(row);
      } else {
        const changes: { column: string; from: any; to: any }[] = [];
        commonColumns.forEach(col => {
          if (row[col] !== match[col]) {
            changes.push({ column: col, from: row[col], to: match[col] });
          }
        });
        if (changes.length > 0) {
          changed.push({ id, changes });
        }
      }
    });

    right.data.forEach(row => {
      const id = String(row[compareKey]).trim();
      if (!leftMap.has(id)) {
        added.push(row);
      }
    });

    return { added, removed, changed };
  }, [left, right, compareKey, commonColumns, leftId, rightId]);

  const handleExport = (data: any[], format: 'xlsx' | 'csv', fileName: string) => {
    const ws = XLSX.utils.json_to_sheet(data);
    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      XLSX.writeFile(wb, `${fileName}.xlsx`);
    } else {
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `${fileName}.csv`);
      link.click();
    }
    setShowExportMenu(null);
  };

  const handleMasterExport = (format: 'xlsx' | 'csv') => {
    if (!diff) return;
    
    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new();
      if (diff.added.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(diff.added), "Added");
      if (diff.removed.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(diff.removed), "Removed");
      if (diff.changed.length > 0) {
        const changedFlat = diff.changed.map(c => ({ 
          ID: c.id, 
          Changes: c.changes.map(ch => `${ch.column}: ${ch.from} -> ${ch.to}`).join(' | ') 
        }));
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(changedFlat), "Modifications");
      }
      XLSX.writeFile(wb, `Comparison_Report_${Date.now()}.xlsx`);
    } else {
      handleExport(diff.added, 'csv', 'Comparison_Summary');
    }
    setMasterExportOpen(false);
  };

  const ExportButton = ({ data, label }: { data: any[], label: string }) => (
    <div className="relative">
      <button 
        onClick={() => setShowExportMenu(showExportMenu === label ? null : label)}
        className="p-1.5 bg-white/20 hover:bg-white/40 rounded-lg transition-all text-current shadow-sm"
      >
        <Download size={16} />
      </button>
      {showExportMenu === label && (
        <div className="absolute right-0 mt-2 w-32 glass-card rounded-xl shadow-2xl z-10 p-1 border-white/40 animate-in zoom-in-95 duration-200">
          <button 
            onClick={() => handleExport(data, 'xlsx', `Comparison_${label}`)}
            className="flex items-center gap-2 w-full p-2 hover:bg-white/30 rounded-lg text-[10px] font-black uppercase tracking-wider text-primary"
          >
            <FileSpreadsheet size={12} className="text-emerald-500" /> Excel
          </button>
          <button 
            onClick={() => handleExport(data, 'csv', `Comparison_${label}`)}
            className="flex items-center gap-2 w-full p-2 hover:bg-white/30 rounded-lg text-[10px] font-black uppercase tracking-wider text-primary"
          >
            <FileText size={12} className="text-blue-500" /> CSV
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="glass-card p-10 rounded-[3rem] shadow-xl border-white/10 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row gap-8 items-end">
          <div className="flex-1 space-y-4">
            <label className="text-[10px] font-black text-secondary tracking-[0.3em] uppercase">Source Matrix (Baseline)</label>
            <select value={leftId} onChange={(e) => setLeftId(e.target.value)} className="w-full p-5 bg-black/5 border-none rounded-[1.5rem] text-sm font-bold text-primary appearance-none focus:ring-4 focus:ring-blue-500/10 transition-all">
              <option value="" className="bg-slate-900">Select source...</option>
              {datasets.map(ds => <option key={ds.id} value={ds.id} className="bg-slate-900">{ds.name}</option>)}
            </select>
          </div>
          
          <div className="hidden lg:block py-6">
            <ArrowRight className="text-blue-500 animate-pulse" />
          </div>
          
          <div className="flex-1 space-y-4">
            <label className="text-[10px] font-black text-secondary tracking-[0.3em] uppercase">Target Matrix (Audit)</label>
            <select value={rightId} onChange={(e) => setRightId(e.target.value)} className="w-full p-5 bg-black/5 border-none rounded-[1.5rem] text-sm font-bold text-primary appearance-none focus:ring-4 focus:ring-blue-500/10 transition-all">
              <option value="" className="bg-slate-900">Select target...</option>
              {datasets.map(ds => <option key={ds.id} value={ds.id} className="bg-slate-900">{ds.name}</option>)}
            </select>
          </div>

          <div className="flex-1 space-y-4">
            <label className="text-[10px] font-black text-blue-500 tracking-[0.3em] uppercase">Primary Sync Key</label>
            <div className="relative">
              <select 
                disabled={commonColumns.length === 0}
                value={compareKey} 
                onChange={(e) => setCompareKey(e.target.value)} 
                className={`w-full p-5 border-none rounded-[1.5rem] text-sm font-bold appearance-none focus:ring-4 transition-all ${
                  commonColumns.length > 0 
                    ? 'bg-blue-500/10 text-blue-600 focus:ring-blue-500/20' 
                    : 'bg-black/5 text-secondary opacity-50'
                }`}
              >
                {commonColumns.length === 0 ? (
                  <option value="">{leftId && rightId ? 'No Common Columns' : 'Awaiting Selection...'}</option>
                ) : (
                  <>
                    <option value="" className="bg-slate-900">Select identity column...</option>
                    {commonColumns.map(col => <option key={col} value={col} className="bg-slate-900">{col}</option>)}
                  </>
                )}
              </select>
              {commonColumns.length > 0 && !compareKey && (
                <div className="absolute top-0 right-0 p-5 pointer-events-none">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {diff && (
          <div className="mt-10 pt-8 border-t border-black/5 flex items-center justify-between">
            <div className="flex items-center gap-3 text-emerald-500 bg-emerald-500/5 px-4 py-2 rounded-xl border border-emerald-500/10">
              <Check size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest">Dimensions Synchronized</span>
            </div>
            <div className="relative">
              <button 
                onClick={() => setMasterExportOpen(!masterExportOpen)}
                className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl hover:shadow-blue-500/20"
              >
                <Download size={18} className="text-emerald-400" />
                Generate Audit Report
                <ChevronDown size={14} className={`transition-transform ${masterExportOpen ? 'rotate-180' : ''}`} />
              </button>
              {masterExportOpen && (
                <div className="absolute right-0 mt-3 w-48 glass-card rounded-2xl shadow-2xl z-50 p-2 border-white/40 animate-in slide-in-from-top-4">
                  <button onClick={() => handleMasterExport('xlsx')} className="flex items-center gap-3 w-full p-4 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase tracking-tighter text-primary group">
                    <FileSpreadsheet size={16} className="text-emerald-500" /> Excel Bundle
                  </button>
                  <button onClick={() => handleMasterExport('csv')} className="flex items-center gap-3 w-full p-4 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase tracking-tighter text-primary group">
                    <FileText size={16} className="text-blue-500" /> CSV Flatfile
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {leftId && rightId && leftId === rightId && (
          <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 animate-in slide-in-from-top-2">
            <AlertCircle size={18} />
            <p className="text-[10px] font-black uppercase tracking-widest">Self-comparison detected. Please select distinct matrices.</p>
          </div>
        )}
      </div>

      {!diff ? (
        <div className="h-80 flex flex-col items-center justify-center text-secondary/30 border-2 border-dashed border-white/10 rounded-[3rem] neo-inset">
          <Diff size={64} className="mb-4 opacity-10" />
          <p className="font-black uppercase tracking-[0.4em] text-[10px]">
            {leftId && rightId ? 'Assign Sync Key to Begin Audit' : 'Select Data Streams for Correlation'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-8 animate-in fade-in zoom-in-95 duration-500">
          {/* Added */}
          <div className="glass-card rounded-[2.5rem] border-emerald-500/10 shadow-xl flex flex-col overflow-hidden">
            <div className="p-6 bg-emerald-500/10 flex items-center justify-between border-b border-white/10">
              <h4 className="font-black text-emerald-500 text-sm uppercase tracking-tighter flex items-center gap-3">
                <PlusCircle size={20} /> Ingress Records
              </h4>
              <div className="flex items-center gap-3">
                <span className="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">{diff.added.length}</span>
                {diff.added.length > 0 && <ExportButton data={diff.added} label="Added" />}
              </div>
            </div>
            <div className="p-6 flex-1 max-h-[450px] overflow-y-auto custom-scrollbar">
              {diff.added.length === 0 ? <p className="text-secondary/30 text-xs font-bold text-center py-20 italic">No new telemetry detected.</p> : (
                <div className="space-y-4">
                  {diff.added.map((row, i) => (
                    <div key={i} className="p-4 bg-emerald-500/5 rounded-2xl text-[10px] border border-emerald-500/10">
                      <span className="font-black block mb-2 text-emerald-600">{compareKey}: {row[compareKey]}</span>
                      <pre className="whitespace-pre-wrap opacity-70 font-bold">{JSON.stringify(row, null, 2)}</pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Changed */}
          <div className="glass-card rounded-[2.5rem] border-blue-500/10 shadow-xl flex flex-col overflow-hidden">
            <div className="p-6 bg-blue-500/10 flex items-center justify-between border-b border-white/10">
              <h4 className="font-black text-blue-500 text-sm uppercase tracking-tighter flex items-center gap-3">
                <RefreshCw size={20} /> Field Variance
              </h4>
              <div className="flex items-center gap-3">
                <span className="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">{diff.changed.length}</span>
                {diff.changed.length > 0 && <ExportButton data={diff.changed} label="Changed" />}
              </div>
            </div>
            <div className="p-6 flex-1 max-h-[450px] overflow-y-auto custom-scrollbar">
              {diff.changed.length === 0 ? <p className="text-secondary/30 text-xs font-bold text-center py-20 italic">Global state is synchronized.</p> : (
                <div className="space-y-5">
                  {diff.changed.map((item, i) => (
                    <div key={i} className="p-5 bg-blue-500/5 rounded-2xl text-[10px] border border-blue-500/10">
                      <span className="font-black block mb-3 text-blue-600">{compareKey}: {item.id}</span>
                      <div className="space-y-2">
                        {item.changes.map((c, j) => (
                          <div key={j} className="grid grid-cols-6 gap-2 items-center">
                            <span className="col-span-2 text-secondary/60 font-black uppercase tracking-tighter truncate">{c.column}</span>
                            <span className="col-span-2 text-rose-500/70 font-bold line-through truncate italic">{String(c.from)}</span>
                            <span className="col-span-2 text-blue-500 font-black truncate">{String(c.to)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Removed */}
          <div className="glass-card rounded-[2.5rem] border-rose-500/10 shadow-xl flex flex-col overflow-hidden">
            <div className="p-6 bg-rose-500/10 flex items-center justify-between border-b border-white/10">
              <h4 className="font-black text-rose-500 text-sm uppercase tracking-tighter flex items-center gap-3">
                <MinusCircle size={20} /> Egress Records
              </h4>
              <div className="flex items-center gap-3">
                <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">{diff.removed.length}</span>
                {diff.removed.length > 0 && <ExportButton data={diff.removed} label="Removed" />}
              </div>
            </div>
            <div className="p-6 flex-1 max-h-[450px] overflow-y-auto custom-scrollbar">
              {diff.removed.length === 0 ? <p className="text-secondary/30 text-xs font-bold text-center py-20 italic">No record depletion found.</p> : (
                <div className="space-y-4">
                  {diff.removed.map((row, i) => (
                    <div key={i} className="p-4 bg-rose-500/5 rounded-2xl text-[10px] border border-rose-500/10">
                      <span className="font-black block mb-2 text-rose-600">{compareKey}: {row[compareKey]}</span>
                      <pre className="whitespace-pre-wrap opacity-70 font-bold">{JSON.stringify(row, null, 2)}</pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareView;
