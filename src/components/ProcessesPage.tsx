import React, { useState } from 'react';
import { Process } from '../types';
import { Search, Filter, MoreVertical, Eye, Download, FileText, Calendar, Building2, Tag, ArrowUpDown, ChevronRight, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn, formatCurrency, parseCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import StatusBadge from './StatusBadge';

interface ProcessesPageProps {
  processes: Process[];
  onUpdateStatus?: (id: string, status: string) => void;
  availableStatuses?: string[];
  fixedType?: string;
  fixedHomologado?: boolean;
}

export default function ProcessesPage({ 
  processes, 
  onUpdateStatus, 
  availableStatuses = [],
  fixedType,
  fixedHomologado
}: ProcessesPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);
  const [filterType, setFilterType] = useState(fixedType || 'todos');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [filterResponsavel, setFilterResponsavel] = useState('todos');

  const filtered = processes.filter(p => {
    const matchesSearch = 
      p.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.orgao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.objeto?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = fixedType ? p.tipo === fixedType : (filterType === 'todos' || p.tipo === filterType);
    const matchesStatus = filterStatus === 'todos' || p.status === filterStatus;
    const matchesResponsavel = filterResponsavel === 'todos' || p.responsavel === filterResponsavel;
    const matchesHomologado = fixedHomologado === undefined || p.homologado === fixedHomologado;

    return matchesSearch && matchesType && matchesStatus && matchesResponsavel && matchesHomologado;
  });

  const totalValue = filtered.reduce((acc, p) => acc + parseCurrency(p.valor), 0);
  const statusOptions = Array.from(new Set(processes.map(p => p.status))).sort();
  const responsavelOptions = Array.from(new Set(processes.map(p => p.responsavel).filter(Boolean))).sort();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-border p-4 rounded-2xl card-shadow">
          <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Total em Disputa</span>
          <p className="text-[20px] font-bold text-primary-blue">{formatCurrency(totalValue)}</p>
          <span className="text-[11px] text-text-secondary">{filtered.length} processos listados</span>
        </div>
        <div className="bg-surface border border-border p-4 rounded-2xl card-shadow">
          <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Taxa de Vitória</span>
          <p className="text-[20px] font-bold text-emerald-600">
            {filtered.length > 0 ? ((filtered.filter(p => p.homologado).length / filtered.length) * 100).toFixed(1) : 0}%
          </p>
          <span className="text-[11px] text-text-secondary">{filtered.filter(p => p.homologado).length} itens conquistados</span>
        </div>
        <div className="bg-surface border border-border p-4 rounded-2xl card-shadow">
          <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Responsáveis</span>
          <div className="flex -space-x-2 mt-2">
            {responsavelOptions.slice(0, 5).map((name, i) => (
              <div key={name} className="w-8 h-8 rounded-full bg-slate-200 border-2 border-surface flex items-center justify-center text-[10px] font-bold" title={name}>
                {name.substring(0, 1)}
              </div>
            ))}
            {responsavelOptions.length > 5 && (
              <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-surface flex items-center justify-center text-[10px] font-bold text-text-muted">
                +{responsavelOptions.length - 5}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input 
            type="text" 
            placeholder="Buscar por licitação, objeto..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue/20 focus:border-primary-blue transition-all text-[14px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-surface border border-border rounded-xl px-4 py-2.5 text-[13px] font-medium text-text-main focus:outline-none focus:ring-2 focus:ring-primary-blue/20"
          >
            <option value="todos">Todos os Tipos</option>
            <option value="pregao">Pregão</option>
            <option value="proposta">Proposta</option>
            <option value="doc">Documento</option>
            <option value="certidao">Certidão</option>
          </select>

          <select 
            value={filterResponsavel}
            onChange={(e) => setFilterResponsavel(e.target.value)}
            className="bg-surface border border-border rounded-xl px-4 py-2.5 text-[13px] font-medium text-text-main focus:outline-none focus:ring-2 focus:ring-primary-blue/20"
          >
            <option value="todos">Responsável: Todos</option>
            {responsavelOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>

          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-surface border border-border rounded-xl px-4 py-2.5 text-[13px] font-medium text-text-main focus:outline-none focus:ring-2 focus:ring-primary-blue/20"
          >
            <option value="todos">Todos os Status</option>
            {statusOptions.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>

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
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider w-12"></th>
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Identificação</th>
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Órgão / UASG</th>
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Responsável</th>
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Data / Prazo</th>
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Valor</th>
                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => {
                const isExpanded = selectedProcess?.id === p.id;
                return (
                  <React.Fragment key={p.id}>
                    <tr 
                      className={cn(
                        "hover:bg-surface-2 transition-colors cursor-pointer group",
                        isExpanded && "bg-blue-50/30"
                      )}
                      onClick={() => setSelectedProcess(isExpanded ? null : p)}
                    >
                      <td className="px-6 py-4">
                        <motion.div
                          animate={{ rotate: isExpanded ? 90 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-text-muted"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </motion.div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-[13px] font-bold text-text-main group-hover:text-primary-blue transition-colors">
                            {p.titulo}
                          </span>
                          <span className="text-[11px] text-text-muted font-mono mt-0.5">{p.id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-text-secondary">
                        <div className="flex flex-col">
                          <span>{p.orgao}</span>
                          {p.uasg && <span className="text-[10px] font-mono text-text-muted">UASG: {p.uasg}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-text-secondary">
                        {p.responsavel || '-'}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-text-secondary">
                        {format(new Date(p.data), "dd MMM yyyy", { locale: ptBR })}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-medium text-text-main">
                        {p.valor || '-'}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge 
                          status={p.status}
                          availableStatuses={availableStatuses}
                          onUpdateStatus={(newStatus) => onUpdateStatus?.(p.id, newStatus)}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={6} className="p-0 border-0">
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: "easeInOut" }}
                              className="overflow-hidden bg-surface-2/50"
                            >
                              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-border">
                                <div className="space-y-6 md:col-span-2">
                                  <div>
                                    <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2">Objeto da Licitação</h4>
                                    <p className="text-[14px] text-text-main leading-relaxed bg-surface p-4 rounded-xl border border-border">
                                      {p.objeto || "Nenhuma descrição adicional informada na planilha."}
                                    </p>
                                  </div>
                                  {p.observacoes && (
                                    <div>
                                      <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2">Observações Internas</h4>
                                      <p className="text-[13px] text-text-secondary leading-relaxed bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                                        {p.observacoes}
                                      </p>
                                    </div>
                                  )}
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="p-4 bg-surface rounded-xl border border-border">
                                      <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Status do Processo</span>
                                      <StatusBadge 
                                        status={p.status}
                                        availableStatuses={availableStatuses}
                                        onUpdateStatus={(newStatus) => onUpdateStatus?.(p.id, newStatus)}
                                      />
                                    </div>
                                    <div className="p-4 bg-surface rounded-xl border border-border">
                                      <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Posição Final</span>
                                      <span className="text-[14px] font-bold text-text-main">{p.posicao || 'Em disputa'}</span>
                                    </div>
                                    <div className="p-4 bg-surface rounded-xl border border-border">
                                      <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Valor do Item</span>
                                      <span className="text-[16px] font-bold text-primary-blue">{p.valor || 'Sob consulta'}</span>
                                    </div>
                                    <div className="p-4 bg-surface rounded-xl border border-border">
                                      <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Homologado</span>
                                      <span className={cn(
                                        "text-[14px] font-bold",
                                        p.homologado ? "text-green-600" : "text-amber-500"
                                      )}>
                                        {p.homologado ? 'Sim' : 'Pendente'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-6">
                                  <div>
                                    <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2">Dados do Certame</h4>
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3 text-[13px]">
                                        <Calendar className="w-4 h-4 text-primary-blue" />
                                        <span className="text-text-secondary">{format(new Date(p.data), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</span>
                                      </div>
                                      <div className="flex items-center gap-3 text-[13px]">
                                        <Building2 className="w-4 h-4 text-primary-blue" />
                                        <span className="text-text-secondary">{p.orgao}</span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="pt-4 border-t border-border flex flex-col gap-2">
                                    <button className="w-full py-2.5 bg-primary-blue text-white rounded-xl text-[13px] font-bold hover:bg-blue-600 transition-all shadow-sm flex items-center justify-center gap-2">
                                      <Download className="w-4 h-4" />
                                      Baixar Edital
                                    </button>
                                    <button className="w-full py-2.5 border border-border bg-surface text-text-main rounded-xl text-[13px] font-bold hover:bg-surface-2 transition-all">
                                      Ver Histórico
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filtered.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-16 h-16 bg-surface-2 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-border">
              <Search className="w-8 h-8 text-text-muted" />
            </div>
            <h4 className="text-[16px] font-semibold text-text-main">Nenhum processo encontrado</h4>
            <p className="text-[14px] text-text-secondary mt-1">Tente ajustar seus termos de busca ou filtros.</p>
          </div>
        )}
      </div>
    </div>
  );
}
