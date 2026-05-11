/** Export button with CSV/Excel dropdown */
'use client';

import { useState, useRef, useEffect } from 'react';
import { Download, FileText, Table } from 'lucide-react';

interface ExportButtonProps {
  onExportCSV: () => void;
  onExportExcel: () => void;
}

export default function ExportButton({ onExportCSV, onExportExcel }: ExportButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FF6B2C] text-white text-sm font-medium hover:bg-[#E85A1E] transition-colors"
      >
        <Download size={16} />
        Dışa Aktar
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
          <button
            onClick={() => { onExportCSV(); setOpen(false); }}
            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <FileText size={16} className="text-gray-400" />
            CSV olarak dışa aktar
          </button>
          <button
            onClick={() => { onExportExcel(); setOpen(false); }}
            className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <Table size={16} className="text-gray-400" />
            Excel olarak dışa aktar
          </button>
        </div>
      )}
    </div>
  );
}
