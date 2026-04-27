import React, { useState, useEffect } from 'react';
import { Process } from '../types';
import { Clock, Calendar, MapPin, CheckCircle2, AlertCircle, ExternalLink, Filter, Search, ChevronRight, DollarSign, TrendingDown, Target, Zap, Share2, Globe, ArrowUpRight, History } from 'lucide-react';
import { format, isToday, isTomorrow, isSameWeek, isAfter, startOfToday, differenceInSeconds } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import StatusBadge from './StatusBadge';

interface PregoesPageProps {
  processes: Process[];
  onUpdateStatus?: (id: string, status: string) => void;
  availableStatuses?: string[];
}

const CountdownTimer = ({ targetDate }: { targetDate: Date }) => {
  const [timeLeft, setTimeLeft] = useState(differenceInSeconds(targetDate, new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(differenceInSeconds(targetDate, new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft <= 0) return <span className="text-red-500 font-bold animate-pulse">Sessão Iniciada</span>;

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="flex items-center gap-1.5 font-mono text-[13px] font-bold text-amber-600">
      <Zap className="w-3.5 h-3.5 fill-amber-500" />
      <span>{hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</span>
    </div>
  );
};

export default function PregoesPage({ 
  processes, 
  onUpdateStatus, 
  availableStatuses = [] 
}: PregoesPageProps) {
  const [activeFilter, setActiveFilter] = useState<'todos' | 'hoje' | 'semana'>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const pregoes = processes
    .filter(p => p.tipo === 'pregao' && p.status !== 'ARQUIVADO')
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());

  const today = startOfToday();
  const filteredPregoes = pregoes.filter(p => {
    const date = new Date(p.data);
    if (!isAfter(date, today) && !isToday(date)) return false;
    if (activeFilter === 'hoje') return isToday(date);
    if (activeFilter === 'semana') return isSameWeek(date, today, { weekStartsOn: 0 });
    return true;
  });

  // Group by Period (Morning: before 12:00, Afternoon: after 12:00)
  const groupedPregoes = filteredPregoes.reduce((acc, p) => {
    const hour = new Date(p.data).getHours();
    const period = hour < 12 ? 'Manhã' : 'Tarde';
    if (!acc[period]) acc[period] = [];
    acc[period].push(p);
    return acc;
  }, {} as Record<string, Process[]>);

  const addToCalendar = (p: Process) => {
    const start = format(new Date(p.data), "yyyyMMdd'T'HHmmss");
    const end = format(new Date(new Date(p.data).getTime() + 60 * 60 * 1000), "yyyyMMdd'T'HHmmss");
    const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Sessão: ' + p.titulo)}&dates=${start}/${end}&details=${encodeURIComponent('Órgão: ' + p.orgao + '\nLink: ' + (p.portalLink || 'Não informado'))}&sf=true&output=xml`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-8">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-[24px] font-bold text-text-main mb-1">Painel de Operações</h2>
          <p className="text-text-secondary text-[14px]">Gestão tática e acompanhamento em tempo real das sessões.</p>
        </div>
        
        <div className="flex bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
          {[
            { id: 'todos', label: 'Todos' },
            { id: 'hoje', label: 'Hoje' },
            { id: 'semana', label: 'Esta Semana' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id as any)}
              className={cn(
                "px-6 py-3 text-[13px] font-bold uppercase tracking-wider transition-all border-r border-border last:border-0",
                activeFilter === f.id ? "bg-surface-3 text-primary-blue" : "text-text-muted hover:bg-surface-2"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Timeline Column */}
        <div className="lg:col-span-8 space-y-10">
          {Object.entries(groupedPregoes).map(([period, items]) => (
            <div key={period} className="space-y-6">
              <div className="flex items-center gap-4">
                <h3 className="text-[12px] font-black text-text-muted uppercase tracking-[2px]">{period}</h3>
                <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
              </div>

              <div className="space-y-4">
                {items.map((p, idx) => {
                  const date = new Date(p.data);
                  const isUrgent = isToday(date);
                  const open = expandedId === p.id;

                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        "bg-surface border rounded-[24px] overflow-hidden transition-all duration-300",
                        open ? "ring-2 ring-primary-blue shadow-xl scale-[1.01]" : "border-border hover:border-text-muted shadow-sm",
                        isUrgent && !open && "border-amber-400"
                      )}
                    >
                      <div 
                        className="p-6 cursor-pointer flex gap-6"
                        onClick={() => setExpandedId(open ? null : p.id)}
                      >
                        <div className="flex flex-col items-center justify-center min-w-[64px] h-[64px] bg-surface-2 border border-border rounded-2xl">
                          <span className="text-[22px] font-black text-text-main line-height-none">{format(date, 'dd')}</span>
                          <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">{format(date, 'MMM', { locale: ptBR })}</span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1 text-[13px] font-bold text-text-main">
                                <Clock className="w-3.5 h-3.5 text-primary-blue" />
                                {format(date, 'HH:mm')}h
                              </div>
                              {isUrgent && <CountdownTimer targetDate={date} />}
                              <StatusBadge 
                                status={p.status}
                                availableStatuses={availableStatuses}
                                onUpdateStatus={(newStatus) => onUpdateStatus?.(p.id, newStatus)}
                                className="ml-2 scale-90 origin-left"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                               {p.portalLink && <Globe className="w-3.5 h-3.5 text-primary-blue" />}
                               <ChevronRight className={cn("w-4 h-4 text-text-muted transition-transform", open && "rotate-90")} />
                            </div>
                          </div>

                          <h4 className="text-[16px] font-bold text-text-main truncate mb-1">
                            {p.titulo}
                          </h4>
                          <p className="text-[13px] text-text-secondary flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-text-muted" />
                            {p.orgao}
                          </p>
                        </div>
                      </div>

                      <AnimatePresence>
                        {open && (
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            exit={{ height: 0 }}
                            className="overflow-hidden bg-surface-2/50 border-t border-border"
                          >
                            <div className="p-8">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div className="space-y-6">
                                  <div className="p-5 bg-surface border border-border rounded-2xl">
                                    <h5 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                                      Estratégia de Lance
                                    </h5>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Preço Mínimo</span>
                                        <span className="text-[16px] font-bold text-text-main">{p.precoMinimo || 'Definir'}</span>
                                      </div>
                                      <div>
                                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Margem Alvo</span>
                                        <span className="text-[16px] font-bold text-green-600">{p.margemLucro || '15%'}</span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="p-5 bg-surface border border-border rounded-2xl">
                                    <h5 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
                                      <History className="w-3.5 h-3.5 text-primary-blue" />
                                      Referência Histórica
                                    </h5>
                                    <div className="flex items-center gap-2 text-text-secondary text-[13px]">
                                      <TrendingDown className="w-4 h-4 text-emerald-500" />
                                      Último vencedor similar: <span className="font-bold text-text-main">{p.historicoLances || 'R$ 145.000'}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-col gap-3">
                                  <h5 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1">Status do Pregão</h5>
                                  <StatusBadge 
                                    status={p.status}
                                    availableStatuses={availableStatuses}
                                    onUpdateStatus={(newStatus) => onUpdateStatus?.(p.id, newStatus)}
                                    className="mb-4"
                                  />

                                  <h5 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-1 font-sans">Ações de Operação</h5>
                                  {p.portalLink && (
                                    <button 
                                      onClick={() => window.open(p.portalLink, '_blank')}
                                      className="w-full flex items-center justify-center gap-2 p-3 bg-text-main text-white rounded-xl text-[13px] font-bold hover:bg-slate-800 transition-all font-sans"
                                    >
                                      Acessar Portal do Pregão
                                      <ExternalLink className="w-4 h-4" />
                                    </button>
                                  )}
                                  <button 
                                    onClick={() => addToCalendar(p)}
                                    className="w-full flex items-center justify-center gap-2 p-3 bg-white border border-border text-text-main rounded-xl text-[13px] font-bold hover:bg-surface-2 transition-all"
                                  >
                                    <Share2 className="w-4 h-4" />
                                    Sincronizar com Agenda
                                  </button>
                                  <button className="w-full text-center py-3 text-[12px] font-bold text-primary-blue hover:underline">
                                    Gerar Termo de Lances
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}

          {filteredPregoes.length === 0 && (
            <div className="bg-surface border border-border border-dashed rounded-[32px] p-24 text-center text-text-muted">
              <Calendar className="w-16 h-16 mx-auto mb-6 opacity-10" />
              <p className="text-[18px] font-medium">Nenhuma sessão encontrada para o período selecionado.</p>
            </div>
          )}
        </div>

        {/* Sidebar Ops Column */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-surface border border-border rounded-[28px] p-8 shadow-sm">
            <h3 className="text-[16px] font-black text-text-main mb-8 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary-blue" />
              Checklist de Saúde
            </h3>
            <div className="space-y-6">
              {[
                { label: 'Token de Assinatura', desc: 'Plugado e certificado válido', ok: true },
                { label: 'Internet Estável', desc: 'Fibra ativa (Backup 4G pronto)', ok: true },
                { label: 'Cátalogos em PDF', desc: 'Formatados e comprimidos', ok: false },
                { label: 'Atestados (SICAF)', desc: 'CRC atualizado no portal', ok: true }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className={cn(
                    "w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0",
                    item.ok ? "border-emerald-500 bg-emerald-50 text-emerald-600" : "border-amber-400 bg-amber-50 text-amber-600"
                  )}>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-text-main leading-tight">{item.label}</p>
                    <p className="text-[12px] text-text-muted mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#172B4D] rounded-[28px] p-8 text-white">
            <h4 className="text-[18px] font-bold mb-4">Relatório de Desempenho</h4>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-end border-b border-white/10 pb-3">
                <span className="text-white/60 text-[12px]">Venceram hoje</span>
                <span className="text-[24px] font-black">R$ 48k</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/10 pb-3">
                <span className="text-white/60 text-[12px]">Margem Média</span>
                <span className="text-[24px] font-black text-emerald-400">22%</span>
              </div>
            </div>
            <button className="w-full py-4 bg-primary-blue rounded-2xl text-[14px] font-black hover:bg-blue-600 transition-all">
              EXPORTAR ANALYTICS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
