import React from 'react';
import { QualificationDoc } from '../types';
import { cn } from '../lib/utils';

interface QualificationDocsProps {
  docs: QualificationDoc[];
}

export default function QualificationDocs({ docs }: QualificationDocsProps) {
  const maxDays = 180;

  return (
    <div className="space-y-4">
      {docs.map((doc) => {
        const pct = doc.diasRestantes < 0 ? 100 :
          Math.max(5, Math.min(100, (1 - doc.diasRestantes / maxDays) * 100));
        
        const getLabel = () => {
          if (doc.diasRestantes < 0) return `Vencido há ${Math.abs(doc.diasRestantes)}d`;
          if (doc.diasRestantes === 0) return 'Vence hoje!';
          return `${doc.diasRestantes}d restantes`;
        };

        const getColorClass = () => {
          switch (doc.tipo) {
            case 'vencido': return 'bg-red-500';
            case 'critico': return 'bg-orange-500';
            case 'urgente': return 'bg-amber-500';
            default: return 'bg-primary-blue';
          }
        };

        const getTextClass = () => {
          switch (doc.tipo) {
            case 'vencido': return 'text-red-600';
            case 'critico': return 'text-orange-600';
            case 'urgente': return 'text-amber-600';
            default: return 'text-primary-blue';
          }
        };

        return (
          <div key={doc.id} className="p-3 bg-surface border border-border rounded-lg hover:bg-surface-2 transition-all cursor-pointer group">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[13px] font-semibold text-text-main group-hover:text-primary-blue transition-colors">{doc.nome}</span>
              <span className={cn("text-[11px] font-bold uppercase", getTextClass())}>
                {getLabel()}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#F1F2F4] rounded-full overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-1000", getColorClass())}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
