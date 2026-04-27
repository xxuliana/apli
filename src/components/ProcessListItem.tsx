import React, { useState } from 'react';
import { Process } from '../types';
import { cn } from '../lib/utils';
import { format, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Bell, FileText, ShieldCheck, Landmark, ChevronDown, DollarSign, TextQuote, LayoutGrid, StickyNote, CheckCircle2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import StatusBadge from './StatusBadge';

interface ProcessListItemProps {
  process: Process;
  onUpdateStatus?: (id: string, newStatus: string) => void;
  availableStatuses?: string[];
}

const typeIcons = {
  pregao: Bell,
  proposta: FileText,
  doc: ShieldCheck,
  certidao: Landmark,
  funcionario: Landmark,
};

const typeColors = {
  pregao: 'bg-blue-500/10 text-blue-400',
  proposta: 'bg-amber-500/10 text-amber-500',
  doc: 'bg-red-500/10 text-red-500',
  certidao: 'bg-emerald-500/10 text-emerald-500',
  funcionario: 'bg-purple-500/10 text-purple-400',
};

export const ProcessListItem: React.FC<ProcessListItemProps> = ({ 
  process, 
  onUpdateStatus, 
  availableStatuses = [] 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = typeIcons[process.tipo];
  const diff = differenceInDays(process.data, new Date());
  
  const getCountdownText = () => {
    if (diff < 0) return { label: `Vencido (${Math.abs(diff)}d)`, color: 'text-red-600' };
    if (diff === 0) return { label: 'Hoje', color: 'text-red-600' };
    if (diff === 1) return { label: 'Amanhã', color: 'text-amber-600' };
    return { label: `${diff} dias`, color: 'text-[#22A06B]' };
  };

  const { label: countdownLabel, color: countdownColor } = getCountdownText();

  return (
    <div 
      className={cn(
        "border-b border-[#F1F2F4] last:border-0 hover:bg-surface-2 transition-colors px-2 -mx-2 rounded-lg cursor-pointer group",
        isExpanded && "bg-surface-2"
      )}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-center gap-4 py-4">
        <div className="w-10 h-10 rounded-full bg-[#F1F2F4] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-text-muted" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-[14px] font-semibold text-text-main truncate group-hover:text-primary-blue transition-colors">
            {process.titulo}
          </h3>
          <p className="text-[12px] text-text-muted truncate mt-0.5">
            {process.orgao}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1 px-4">
          <span className={cn("text-[13px] font-semibold", countdownColor)}>
            {countdownLabel}
          </span>
          <span className="text-[11px] text-text-muted font-medium">
            {format(process.data, 'dd MMM', { locale: ptBR })}
          </span>
        </div>

        <div className="text-text-muted group-hover:text-primary-blue transition-colors">
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden pb-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 px-14">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <TextQuote className="w-4 h-4 text-primary-blue mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase block">Objeto Completo</span>
                    <p className="text-[13px] text-text-secondary leading-relaxed">{process.objeto || "Não informado na planilha."}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-primary-blue" />
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase block">Valor / UASG</span>
                    <p className="text-[14px] font-bold text-text-main">
                      {process.valor || "Sob consulta"}
                      {process.uasg && <span className="text-[11px] text-text-muted font-normal ml-2">(UASG: {process.uasg})</span>}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary-blue" />
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase block">Responsável Interno</span>
                    <p className="text-[13px] text-text-secondary font-medium">{process.responsavel || "Não atribuído"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary-blue" />
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase block">Status do Processo</span>
                    <StatusBadge 
                      status={process.status}
                      availableStatuses={availableStatuses}
                      onUpdateStatus={(newStatus) => onUpdateStatus?.(process.id, newStatus)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-primary-blue" />
                  <div>
                    <span className="text-[10px] font-bold text-text-muted uppercase block">Modalidade / Tipo</span>
                    <p className="text-[13px] text-text-secondary capitalize">{process.tipo}</p>
                  </div>
                </div>
                {process.observacoes && (
                  <div className="flex items-start gap-2">
                    <StickyNote className="w-4 h-4 text-primary-blue mt-0.5" />
                    <div>
                      <span className="text-[10px] font-bold text-text-muted uppercase block">Observações</span>
                      <p className="text-[13px] text-text-secondary leading-relaxed">{process.observacoes}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 pt-2">
                  <button className="px-3 py-1.5 bg-primary-blue text-white rounded-lg text-[11px] font-bold uppercase tracking-wider hover:bg-blue-600 transition-colors">
                    Ver Planilha
                  </button>
                  <button className="px-3 py-1.5 border border-border rounded-lg text-[11px] font-bold uppercase tracking-wider hover:bg-white transition-colors">
                    Histórico
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProcessListItem;
