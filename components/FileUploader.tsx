
import React, { useRef, useState } from 'react';
import { Upload, AlertCircle, FileStack } from 'lucide-react';
import { ExcelData } from '../types';

interface FileUploaderProps {
  onUpload: (data: ExcelData) => void;
}

declare const XLSX: any;

const FileUploader: React.FC<FileUploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        workbook.SheetNames.forEach((sheetName: string) => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          if (jsonData.length > 0) {
            const headers = jsonData[0] as string[];
            const rows = XLSX.utils.sheet_to_json(worksheet);
            onUpload({
              id: Math.random().toString(36).substr(2, 9),
              name: `${file.name} - ${sheetName}`,
              data: rows,
              columns: headers,
              timestamp: Date.now(),
              type: 'source'
            });
          }
        });
        setLoading(false);
      };
      reader.onerror = () => {
        setError("Error reading file");
        setLoading(false);
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      setError("Failed to parse Excel file");
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); if(e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]); }}
        onClick={() => fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-3xl transition-all duration-500 p-16 text-center neo-inset border-2 border-transparent group ${
          isDragging 
            ? 'border-blue-400 bg-blue-50/50 scale-[0.98]' 
            : 'hover:bg-slate-50/50'
        }`}
      >
        <input type="file" ref={fileInputRef} onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])} accept=".xlsx, .xls, .csv" className="hidden" />
        
        <div className="flex flex-col items-center gap-6">
          <div className={`p-6 rounded-3xl transition-all duration-500 shadow-xl ${loading ? 'bg-indigo-600 animate-pulse' : 'bg-white group-hover:scale-110 group-hover:rotate-3 shadow-blue-100 group-hover:shadow-blue-200'}`}>
            {loading ? (
              <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <FileStack size={36} className="text-blue-600" />
            )}
          </div>
          <div>
            <p className="text-xl font-extrabold text-slate-800">
              {loading ? 'Decrypting Spreadsheet...' : 'Ingest Data Store'}
            </p>
            <p className="text-slate-400 mt-2 font-medium text-sm tracking-wide">
              Drag & Drop your assets or <span className="text-blue-500 underline decoration-2 underline-offset-4">browse local storage</span>
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 p-4 glass-card border-red-200/50 rounded-2xl flex items-center gap-3 text-red-600 animate-in bounce-in duration-300">
          <AlertCircle size={20} />
          <p className="text-sm font-bold tracking-tight">{error}</p>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
