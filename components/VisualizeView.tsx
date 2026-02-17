
import React, { useState, useMemo } from 'react';
import { ExcelData } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ScatterChart, Scatter, ZAxis
} from 'recharts';
import { 
  ChartBar, ChartLine, ChartPie, Settings2, Maximize2, Layers, 
  Download, FileSpreadsheet, FileText, ChevronDown, 
  Hexagon, Target
} from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

declare const XLSX: any;

interface VisualizeViewProps {
  data: ExcelData | null;
}

const VisualizeView: React.FC<VisualizeViewProps> = ({ data }) => {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area' | 'pie' | 'radar' | 'scatter'>('bar');
  const [xAxis, setXAxis] = useState<string>('');
  const [yAxes, setYAxes] = useState<string[]>([]);
  const [exportOpen, setExportOpen] = useState(false);

  const numericColumns = useMemo(() => {
    if (!data || data.data.length === 0) return [];
    return data.columns.filter(col => {
      const val = data.data[0][col];
      return typeof val === 'number' || (!isNaN(Number(val)) && val !== "");
    });
  }, [data]);

  const categoricalColumns = useMemo(() => data ? data.columns : [], [data]);

  React.useEffect(() => {
    if (categoricalColumns.length > 0 && !xAxis) setXAxis(categoricalColumns[0]);
    if (numericColumns.length > 0 && yAxes.length === 0) setYAxes([numericColumns[0]]);
  }, [categoricalColumns, numericColumns]);

  const handleExport = (format: 'xlsx' | 'csv') => {
    if (!data) return;
    const ws = XLSX.utils.json_to_sheet(data.data);
    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Fused_Data");
      XLSX.writeFile(wb, `${data.name.replace(/\s+/g, '_')}.xlsx`);
    } else {
      const csv = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `${data.name.replace(/\s+/g, '_')}.csv`);
      link.click();
    }
    setExportOpen(false);
  };

  if (!data) {
    return (
      <div className="h-96 glass-card rounded-[3rem] flex flex-col items-center justify-center text-secondary/40 gap-6 border-2 border-dashed border-white/10">
        <div className="p-10 rounded-full neo-inset">
           <ChartBar size={80} />
        </div>
        <p className="font-black uppercase tracking-[0.4em] text-xs">Null Point: Awaiting Data Buffer</p>
      </div>
    );
  }

  const renderChart = () => {
    if (!xAxis || yAxes.length === 0) return null;
    const chartData = data.data.slice(0, 50);
    const commonProps = { data: chartData, margin: { top: 20, right: 30, left: 0, bottom: 0 } };

    switch (chartType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey={xAxis} axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11, fontWeight: 700}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11, fontWeight: 700}} />
            <Tooltip contentStyle={{borderRadius: '24px', border: 'none', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)', boxShadow: '0 25px 50px rgba(0,0,0,0.1)'}} />
            <Legend verticalAlign="top" height={40} wrapperStyle={{paddingBottom: '20px', fontWeight: 700}} />
            {yAxes.map((y, i) => <Line key={y} type="monotone" dataKey={y} stroke={COLORS[i % COLORS.length]} strokeWidth={5} dot={{r: 5, strokeWidth: 3, fill: '#fff'}} activeDot={{r: 10}} />)}
          </LineChart>
        );
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              {yAxes.map((y, i) => (
                <linearGradient key={`grad-${y}`} id={`color-${y}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.4}/>
                  <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0}/>
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey={xAxis} axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11, fontWeight: 700}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11, fontWeight: 700}} />
            <Tooltip contentStyle={{borderRadius: '24px', border: 'none', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)'}} />
            {yAxes.map((y, i) => <Area key={y} type="monotone" dataKey={y} fill={`url(#color-${y})`} stroke={COLORS[i % COLORS.length]} strokeWidth={4} />)}
          </AreaChart>
        );
      case 'pie':
        const pieData = chartData.map(d => ({ name: d[xAxis], value: Number(d[yAxes[0]]) }));
        return (
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={90} outerRadius={140} paddingAngle={8} dataKey="value" stroke="none">
              {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />)}
            </Pie>
            <Tooltip contentStyle={{borderRadius: '24px', border: 'none', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)'}} />
            <Legend verticalAlign="bottom" height={36} wrapperStyle={{paddingTop: '20px', fontWeight: 700}} />
          </PieChart>
        );
      case 'radar':
        return (
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke="rgba(0,0,0,0.05)" />
            <PolarAngleAxis dataKey={xAxis} tick={{fill: 'currentColor', fontSize: 10, fontWeight: 700}} />
            <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{fontSize: 9}} />
            {yAxes.map((y, i) => (
              <Radar key={y} name={y} dataKey={y} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.6} strokeWidth={3} />
            ))}
            <Tooltip contentStyle={{borderRadius: '24px', border: 'none', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)'}} />
            <Legend />
          </RadarChart>
        );
      case 'scatter':
        const scatterData = chartData.map(d => ({ x: Number(d[xAxis]), y: Number(d[yAxes[0]]), z: 100 }));
        return (
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
            <XAxis type="number" dataKey="x" name={xAxis} axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11}} />
            <YAxis type="number" dataKey="y" name={yAxes[0]} axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11}} />
            <ZAxis type="number" dataKey="z" range={[60, 400]} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{borderRadius: '24px', border: 'none', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)'}} />
            <Scatter name="Data Point" data={scatterData} fill={COLORS[0]}>
              {scatterData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Scatter>
            <Legend />
          </ScatterChart>
        );
      case 'bar':
      default:
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey={xAxis} axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11, fontWeight: 700}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: 'currentColor', fontSize: 11, fontWeight: 700}} />
            <Tooltip cursor={{fill: 'rgba(0,0,0,0.03)'}} contentStyle={{borderRadius: '24px', border: 'none', background: 'var(--glass-bg)', backdropFilter: 'blur(20px)'}} />
            {yAxes.map((y, i) => <Bar key={y} dataKey={y} fill={COLORS[i % COLORS.length]} radius={[12, 12, 0, 0]} barSize={40} />)}
          </BarChart>
        );
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <aside className="lg:col-span-1 space-y-8">
          <div className="glass-card p-10 rounded-[3rem] shadow-2xl border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 -mr-6 -mt-6 opacity-[0.03] group-hover:rotate-12 transition-transform duration-1000">
               <Settings2 size={160} />
            </div>
            <h3 className="font-black mb-12 flex items-center gap-4 text-xl tracking-tighter text-primary">
              <div className="p-2 bg-blue-500 rounded-xl text-white">
                <Settings2 size={20} />
              </div>
              Mapping
            </h3>
            
            <div className="space-y-12">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-secondary/60">Geo-Matrix</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {id: 'bar', icon: ChartBar},
                    {id: 'line', icon: ChartLine},
                    {id: 'area', icon: Layers},
                    {id: 'pie', icon: ChartPie},
                    {id: 'radar', icon: Hexagon},
                    {id: 'scatter', icon: Target}
                  ].map(t => (
                    <button 
                      key={t.id}
                      onClick={() => setChartType(t.id as any)} 
                      className={`p-4 rounded-2xl border-2 transition-all flex justify-center hover-lift ${chartType === t.id ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-500/30' : 'bg-black/5 border-transparent text-secondary hover:bg-black/10'}`}
                    >
                      <t.icon size={20} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-secondary/60">Origin Axis</label>
                <select value={xAxis} onChange={(e) => setXAxis(e.target.value)} className="w-full p-5 bg-black/5 rounded-[1.5rem] text-sm font-black border-none outline-none focus:ring-4 focus:ring-blue-500/10 appearance-none text-primary">
                  {categoricalColumns.map(col => <option key={col} value={col} className="bg-slate-900">{col}</option>)}
                </select>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-secondary/60">Data Strata</label>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-3 custom-scrollbar">
                  {numericColumns.map(col => (
                    <label key={col} className={`flex items-center gap-4 text-sm font-bold p-4 rounded-2xl cursor-pointer transition-all ${yAxes.includes(col) ? 'bg-blue-500/10 text-blue-500' : 'hover:bg-black/5 text-secondary'}`}>
                      <input 
                        type="checkbox" 
                        checked={yAxes.includes(col)}
                        onChange={(e) => {
                          if (e.target.checked) setYAxes(prev => [...prev, col]);
                          else setYAxes(prev => prev.filter(y => y !== col));
                        }}
                        className="rounded-lg w-6 h-6 text-blue-600 border-none bg-black/10 focus:ring-offset-0 transition-all"
                      />
                      {col}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-3">
          <div className="glass-card p-12 rounded-[3.5rem] shadow-2xl border-white/10 h-[700px] relative">
            <div className="flex items-center justify-between mb-12">
              <div className="space-y-1">
                <h3 className="text-4xl font-black text-primary tracking-tighter">
                  {data.name}
                </h3>
                <p className="text-[10px] uppercase font-black tracking-[0.5em] text-blue-500">Live Projection v2</p>
              </div>
              <div className="flex gap-3 items-center">
                 {/* Export Hub */}
                 <div className="relative">
                    <button 
                      onClick={() => setExportOpen(!exportOpen)}
                      className="group flex items-center gap-3 px-6 py-4 bg-slate-900 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all duration-300 shadow-xl shadow-slate-200 hover:shadow-blue-200"
                    >
                      <Download size={18} className="text-amber-400 group-hover:animate-bounce" />
                      Export Data
                      <ChevronDown size={14} className={`transition-transform duration-300 ${exportOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {exportOpen && (
                      <div className="absolute right-0 mt-3 w-48 glass-card rounded-2xl shadow-2xl z-50 p-2 border-white/40 animate-in slide-in-from-top-4 duration-300 overflow-hidden">
                        <button 
                          onClick={() => handleExport('xlsx')}
                          className="flex items-center gap-3 w-full p-4 hover:bg-white/30 rounded-xl text-xs font-black uppercase tracking-tighter text-primary group"
                        >
                          <FileSpreadsheet size={18} className="text-emerald-500 group-hover:scale-110 transition-transform" /> 
                          Excel Binary
                        </button>
                        <button 
                          onClick={() => handleExport('csv')}
                          className="flex items-center gap-3 w-full p-4 hover:bg-white/30 rounded-xl text-xs font-black uppercase tracking-tighter text-primary group"
                        >
                          <FileText size={18} className="text-blue-500 group-hover:scale-110 transition-transform" /> 
                          Comma Separated
                        </button>
                      </div>
                    )}
                 </div>

                 <button className="p-4 bg-black/5 rounded-2xl text-secondary hover:bg-black/10 transition-colors shadow-sm">
                    <Maximize2 size={20} />
                 </button>
              </div>
            </div>
            <div className="w-full h-full pb-24 text-secondary">
              <ResponsiveContainer width="100%" height="100%">
                {renderChart() || <div className="flex items-center justify-center h-full text-secondary/20 font-black uppercase tracking-[0.5em] text-xs">Awaiting Matrix Mapping</div>}
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default VisualizeView;
