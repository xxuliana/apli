import React from 'react';
import { Search, Download, Database } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface SimpleListPageProps {
  title: string;
  items: any[];
  columns: { header: string; key: string; render?: (val: any) => React.ReactNode }[];
}

export default function SimpleListPage({ title, items, columns }: SimpleListPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-[20px] font-bold text-text-main">{title}</h2>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input 
              type="text" 
              placeholder={`Buscar em ${title.toLowerCase()}...`}
              className="pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue/20 focus:border-primary-blue transition-all text-[14px] w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary-blue text-white rounded-xl text-[13px] font-bold hover:bg-blue-600 transition-colors shadow-sm">
            <Download className="w-4 h-4" />
            Relatório
          </button>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-[20px] overflow-hidden card-shadow">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-2 border-b border-border">
                {columns.map((col, idx) => (
                  <th key={idx} className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-surface-2 transition-colors">
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className="px-6 py-4 text-[13px] text-text-secondary">
                      {col.render ? col.render(item[col.key]) : item[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {items.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-surface-2 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-border">
              <Database className="w-8 h-8 text-text-muted" />
            </div>
            <h4 className="text-[16px] font-semibold text-text-main">Nenhum registro encontrado</h4>
            <p className="text-[14px] text-text-secondary mt-1">Este módulo ainda não possui dados vinculados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
