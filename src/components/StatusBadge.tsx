import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { Plus, Check, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StatusBadgeProps {
  status: string;
  availableStatuses: string[];
  onUpdateStatus: (newStatus: string) => void;
  className?: string;
}

export default function StatusBadge({ status, availableStatuses, onUpdateStatus, className }: StatusBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  const handleAdd = () => {
    if (newStatus.trim()) {
      onUpdateStatus(newStatus.trim());
      setNewStatus('');
      setIsAdding(false);
      setIsOpen(false);
    }
  };

  const statusColors: Record<string, string> = {
    'ARQUIVADO': 'bg-slate-100 text-slate-500',
    'PENDENTE': 'bg-amber-100 text-amber-600',
    'VENCEU': 'bg-green-100 text-green-600',
    'HOMOLOGADO': 'bg-green-100 text-green-600',
    'EM ANÁLISE TÉCNICA': 'bg-blue-100 text-primary-blue',
    'AGUARDANDO HOMOLOGAÇÃO': 'bg-purple-100 text-purple-600',
  };

  const colorClass = statusColors[status.toUpperCase()] || 'bg-blue-50 text-blue-600 border border-blue-100';

  return (
    <div className={cn("relative inline-block", className)}>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={cn(
          "px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 group hover:ring-2 hover:ring-offset-1 hover:ring-primary-blue/30",
          colorClass
        )}
      >
        {status}
        <ChevronDown className={cn("w-3 h-3 transition-transform", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
                setIsAdding(false);
              }} 
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute left-0 mt-2 w-56 bg-surface border border-border rounded-2xl shadow-2xl z-50 p-2 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="max-h-48 overflow-y-auto space-y-1 mb-2">
                {availableStatuses.map(s => (
                  <button
                    key={s}
                    onClick={() => {
                      onUpdateStatus(s);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-[12px] font-medium transition-colors flex items-center justify-between group",
                      s === status ? "bg-primary-blue/5 text-primary-blue" : "hover:bg-surface-2 text-text-secondary hover:text-text-main"
                    )}
                  >
                    {s}
                    {s === status && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-border">
                {isAdding ? (
                  <div className="flex items-center gap-2 px-1">
                    <input 
                      autoFocus
                      type="text"
                      className="flex-1 bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-blue"
                      placeholder="Novo status..."
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    />
                    <button 
                      onClick={handleAdd}
                      className="p-1.5 bg-primary-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsAdding(true)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] font-bold text-primary-blue hover:bg-primary-blue/5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar Personalizado
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
