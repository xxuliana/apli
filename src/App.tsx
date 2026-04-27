import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import DashboardCard from './components/DashboardCard';
import ProcessListItem from './components/ProcessListItem';
import QualificationDocs from './components/QualificationDocs';
import MiniCalendar from './components/MiniCalendar';
import NewProcessModal from './components/NewProcessModal';
import ProcessesPage from './components/ProcessesPage';
import PregoesPage from './components/PregoesPage';
import SimpleListPage from './components/SimpleListPage';
import { format, isToday, isSameWeek, addDays, isAfter, isBefore } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Process, Notification, QualificationDoc } from './types';
import { ClipboardList, AlertCircle, Bell, Trophy, Plus, LayoutDashboard, Database, FileDigit, Users, ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { fetchProcesses, fetchDocs } from './services/dataService';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [processos, setProcessos] = useState<Process[]>([]);
  const [docs, setDocs] = useState<QualificationDoc[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [orgaoFilter, setOrgaoFilter] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [customStatuses, setCustomStatuses] = useState<string[]>(['Pendente', 'Em Análise Técnica', 'Aguardando Homologação', 'Arquivado', 'Habilitado', 'Desclassificado', 'Venceu']);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [fetchedProcesses, fetchedDocs] = await Promise.all([
        fetchProcesses(),
        fetchDocs()
      ]);
      setProcessos(fetchedProcesses);
      setDocs(fetchedDocs);
      
      // Generate real notifications
      const newNotifications: Notification[] = [];
      const now = new Date();
      const in7Days = addDays(now, 7);

      // Docs notifications
      fetchedDocs.forEach(d => {
        if (d.tipo === 'vencido') {
          newNotifications.push({
            id: `notif-v-${d.id}`,
            tipo: 'critico',
            unread: true,
            titulo: 'Certidão Vencida',
            desc: `O documento ${d.nome} expirou há ${Math.abs(d.diasRestantes)} dias.`,
            tempo: 'ALERTA'
          });
        } else if (d.tipo === 'critico' || d.tipo === 'urgente') {
          newNotifications.push({
            id: `notif-u-${d.id}`,
            tipo: 'urgente',
            unread: true,
            titulo: 'Vencimento Próximo',
            desc: `O documento ${d.nome} vence em ${d.diasRestantes} dias.`,
            tempo: 'BREVE'
          });
        }
      });

      // Process notifications
      fetchedProcesses.forEach(p => {
        const pDate = new Date(p.data);
        if (p.tipo === 'pregao' && isAfter(pDate, now) && isBefore(pDate, in7Days)) {
          newNotifications.push({
            id: `notif-p-${p.id}`,
            tipo: 'atencao',
            unread: true,
            titulo: 'Disputa em Breve',
            desc: `Sessão agendada para ${p.titulo} em ${format(pDate, 'dd/MM')}.`,
            tempo: 'AGENDA'
          });
        }
      });

      setNotificacoes(newNotifications.sort((a, b) => a.unread === b.unread ? 0 : a.unread ? -1 : 1));
      setLoading(false);
    };
    loadData();
  }, []);

  const updateProcessStatus = (id: string, newStatus: string) => {
    setProcessos(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
    if (!customStatuses.includes(newStatus)) {
      setCustomStatuses(prev => [...prev, newStatus].sort());
    }
  };

  const handleSaveProcess = (data: any) => {
    const newProcess: Process = {
      id: Math.random().toString(36).substr(2, 9),
      tipo: data.tipo,
      urgencia: 'normal', // Default or calculate based on date
      titulo: data.nome,
      orgao: data.orgao,
      data: new Date(data.data),
      status: 'Novo'
    };
    setProcessos([newProcess, ...processos]);
    setIsModalOpen(false);
  };

  const hasUnread = notificacoes.some(n => n.unread);

  const activeProcessos = processos.filter(p => p.status !== 'ARQUIVADO');

  const filteredProcessos = activeProcessos.filter(p => {
    const matchesType = activeTab === 'todos' || 
      (activeTab === 'pregao' && p.tipo === 'pregao') ||
      (activeTab === 'docs' && p.tipo === 'doc') ||
      (activeTab === 'certidoes' && p.tipo === 'certidao');

    const matchesStatus = statusFilter === 'todos' || p.status === statusFilter;
    const matchesOrgao = orgaoFilter === 'todos' || p.orgao === orgaoFilter;

    return matchesType && matchesStatus && matchesOrgao;
  });

  const statusOptions = Array.from(new Set(activeProcessos.map(p => p.status))).sort();
  const orgaoOptions = Array.from(new Set(activeProcessos.map(p => p.orgao))).sort();

  const docsCritical = docs.filter(d => d.tipo !== 'ok').length;
  const pregoesSemana = activeProcessos.filter(p => p.tipo === 'pregao' && isSameWeek(new Date(p.data), new Date(), { weekStartsOn: 0 })).length;
  const vencidosCount = processos.filter(p => p.homologado || p.status.toUpperCase() === 'VENCEU').length;

  const nextPregao = activeProcessos
    .filter(p => p.tipo === 'pregao' && isAfter(new Date(p.data), new Date()))
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())[0];

  const showCriticalAlert = docs.some(d => d.tipo === 'vencido');

  return (
    <div className="min-h-screen bg-bg text-text-main">
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className={cn(
        "flex flex-col min-h-screen transition-all duration-300",
        "md:ml-[260px]"
      )}>
        <Topbar 
          onMenuClick={() => setIsSidebarOpen(true)}
          onNewProcess={() => setIsModalOpen(true)}
          onAlertsClick={() => {}}
          hasUnread={hasUnread}
          title={activePage === 'dashboard' ? 'Dashboard' : activePage.charAt(0).toUpperCase() + activePage.slice(1)}
        />

        <main className="p-10 flex-1">
          <AnimatePresence mode="wait">
            {activePage === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Critical real-time alert banner */}
                <AnimatePresence>
                  {showCriticalAlert && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                      animate={{ height: 'auto', opacity: 1, marginBottom: 32 }}
                      exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                      className="bg-red-50 border border-red-200 rounded-[16px] p-6 flex items-start gap-4 overflow-hidden relative shadow-sm"
                    >
                      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-red-900 font-bold text-[16px] mb-1">Certidões Vencidas Detectadas</h4>
                        <p className="text-red-700 text-[14px]">
                          Existem documentos na sua pasta de habilitação que já expiraram. Isso pode causar desclassificação imediata em novos pregões.
                        </p>
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider animate-pulse">
                          Crítico
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                {/* Stats Grid - MATCHES THEME (repeat 3 columns, or 4 if standard) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <DashboardCard 
                    label="Processos Ativos" 
                    value={activeProcessos.length} 
                    subValue={`${activeProcessos.length} registros ativos`} 
                    icon={ClipboardList} 
                    variant="blue" 
                    delay={1}
                  />
                  <DashboardCard 
                    label="Docs. Vencendo" 
                    value={docsCritical} 
                    subValue={`${docs.filter(d => d.tipo === 'vencido').length} já vencidos`} 
                    icon={AlertCircle} 
                    variant="red" 
                    delay={2}
                  />
                  <DashboardCard 
                    label="Pregões esta semana" 
                    value={pregoesSemana} 
                    subValue={nextPregao ? `Prox: ${format(new Date(nextPregao.data), 'dd/MM')}` : "Nenhum agendado"} 
                    icon={Bell} 
                    variant="gold" 
                    delay={3}
                  />
                  <DashboardCard 
                    label="Histórico Sucesso" 
                    value={vencidosCount} 
                    subValue={`${vencidosCount} itens conquistados`} 
                    icon={Trophy} 
                    variant="green" 
                    delay={4}
                  />
                </div>

                {/* Main Content Areas */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="bg-surface border border-border rounded-[16px] overflow-hidden card-shadow">
                      <div className="p-6 border-b border-border space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <h3 className="font-sans font-semibold text-[18px] text-[#172B4D]">
                            Prazos Urgentes
                          </h3>
                          <div className="flex bg-surface-2 p-1 rounded-lg border border-border">
                            {['todos', 'pregao', 'docs', 'certidoes'].map(tab => (
                              <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                  "px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all",
                                  activeTab === tab ? "bg-surface shadow-sm text-primary-blue" : "text-text-muted hover:text-text-secondary"
                                )}
                              >
                                {tab === 'pregao' ? 'Pregão' : tab === 'docs' ? 'Documento' : tab === 'certidoes' ? 'Certidão' : 'Todos'}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-4 pt-4 border-t border-[#F1F2F4]">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Status:</span>
                            <select 
                              value={statusFilter}
                              onChange={(e) => setStatusFilter(e.target.value)}
                              className="bg-surface-2 border border-border rounded-md px-2 py-1 text-[12px] font-medium text-text-main focus:outline-none focus:ring-1 focus:ring-primary-blue"
                            >
                              <option value="todos">Todos</option>
                              {statusOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Órgão:</span>
                            <select 
                              value={orgaoFilter}
                              onChange={(e) => setOrgaoFilter(e.target.value)}
                              className="bg-surface-2 border border-border rounded-md px-2 py-1 text-[12px] font-medium text-text-main focus:outline-none focus:ring-1 focus:ring-primary-blue max-w-[200px]"
                            >
                              <option value="todos">Todos</option>
                              {orgaoOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>

                          <button 
                            onClick={() => {
                              setActiveTab('todos');
                              setStatusFilter('todos');
                              setOrgaoFilter('todos');
                            }}
                            className="text-[11px] font-bold text-primary-blue uppercase tracking-wider hover:underline ml-auto"
                          >
                            Limpar Filtros
                          </button>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex text-[11px] font-bold text-text-muted uppercase tracking-wider mb-4 border-b border-[#F1F2F4] pb-4">
                          <span className="w-10"></span>
                          <span className="flex-1">Identificação / Órgão</span>
                          <span className="w-32 text-right">Status / Prazo</span>
                        </div>
                        <div className="space-y-0">
                          {filteredProcessos.map(process => (
                            <ProcessListItem 
                              key={process.id} 
                              process={process} 
                              onUpdateStatus={updateProcessStatus}
                              availableStatuses={customStatuses}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-surface border border-border rounded-[16px] p-6 card-shadow">
                        <h3 className="font-sans font-semibold text-[16px] text-[#172B4D] mb-6">Ações Rápidas</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { icon: Database, label: 'Planilha', desc: 'Google Sheets' },
                            { icon: FileDigit, label: 'Arquivos', desc: 'Drive' },
                            { icon: Plus, label: 'Licitação', desc: 'Novo Registro' },
                            { icon: Users, label: 'Equipe', desc: 'Prontuários' },
                          ].map(item => (
                            <button key={item.label} className="flex flex-col items-start gap-2 p-4 bg-surface-2 border border-border rounded-xl hover:bg-surface-3 transition-all group">
                              <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center border border-border group-hover:border-primary-blue transition-colors">
                                <item.icon className="w-4 h-4 text-text-muted group-hover:text-primary-blue" />
                              </div>
                              <div className="text-left">
                                <p className="text-[14px] font-semibold text-text-main">{item.label}</p>
                                <p className="text-[12px] text-text-muted">{item.desc}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-surface border border-border rounded-[16px] p-6 card-shadow">
                        <h3 className="font-sans font-semibold text-[16px] text-[#172B4D] mb-6">Atividade Recente</h3>
                        <div className="space-y-4">
                          {notificacoes.slice(0, 3).map(n => (
                            <div key={n.id} className="flex gap-3 pb-4 border-b border-[#F1F2F4] last:border-0 last:pb-0">
                              <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-[#DEEBFF]" />
                              <div>
                                <h4 className="text-[13px] font-semibold text-text-main leading-tight mb-1">{n.titulo}</h4>
                                <p className="text-[12px] text-text-secondary leading-relaxed mb-1 line-clamp-1">{n.desc}</p>
                                <span className="text-[11px] text-text-muted uppercase font-medium">{n.tempo}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="bg-surface border border-border rounded-[16px] p-6 card-shadow">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-sans font-semibold text-[16px] text-[#172B4D]">Habilitação</h3>
                        <button className="text-[12px] font-bold text-primary-blue uppercase tracking-wider">Expandir</button>
                      </div>
                      <QualificationDocs docs={docs} />
                    </div>

                    <div className="bg-surface border border-border rounded-[16px] p-6 card-shadow">
                      <h3 className="font-sans font-semibold text-[16px] text-[#172B4D] mb-6">Agenda</h3>
                      <MiniCalendar processes={processos} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            {activePage === 'processos' && (
              <motion.div
                key="processos"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <ProcessesPage 
                  processes={processos} 
                  onUpdateStatus={updateProcessStatus}
                  availableStatuses={customStatuses}
                />
              </motion.div>
            )}
            
            {activePage === 'pregoes' && (
              <motion.div
                key="pregoes"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <PregoesPage 
                  processes={processos} 
                  onUpdateStatus={updateProcessStatus}
                  availableStatuses={customStatuses}
                />
              </motion.div>
            )}
            
            {activePage === 'propostas' && (
              <motion.div key="propostas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProcessesPage processes={processos} fixedType="proposta" onUpdateStatus={updateProcessStatus} availableStatuses={customStatuses} />
              </motion.div>
            )}

            {activePage === 'documentos' && (
              <motion.div key="documentos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProcessesPage processes={processos} fixedType="doc" onUpdateStatus={updateProcessStatus} availableStatuses={customStatuses} />
              </motion.div>
            )}

            {activePage === 'certidoes' && (
              <motion.div key="certidoes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProcessesPage processes={processos} fixedType="certidao" onUpdateStatus={updateProcessStatus} availableStatuses={customStatuses} />
              </motion.div>
            )}

            {activePage === 'funcionarios' && (
              <motion.div key="funcionarios" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProcessesPage processes={processos} fixedType="funcionario" onUpdateStatus={updateProcessStatus} availableStatuses={customStatuses} />
              </motion.div>
            )}

            {activePage === 'vencedores' && (
              <motion.div key="vencedores" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ProcessesPage processes={processos} fixedHomologado={true} onUpdateStatus={updateProcessStatus} availableStatuses={customStatuses} />
              </motion.div>
            )}

            {activePage === 'fornecedores' && (
              <motion.div key="fornecedores" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SimpleListPage 
                  title="Fornecedores" 
                  items={[
                    { nome: 'TecnoSupply Ltda', cnpj: '00.000.000/0001-00', telefone: '(11) 4002-8922', email: 'contato@tecnosupply.com', categoria: 'Informática', status: 'Ativo' },
                    { nome: 'Global Comercio e Servicos', cnpj: '11.111.111/0001-11', telefone: '(21) 3344-5566', email: 'vendas@globalservicos.com', categoria: 'Mobiliário', status: 'Ativo' },
                    { nome: 'EcoLimpeza EIRELI', cnpj: '22.222.222/0001-22', telefone: '(91) 98877-6655', email: 'financeiro@ecolimpeza.com', categoria: 'Limpeza', status: 'Pendente' }
                  ]}
                  columns={[
                    { header: 'Fornecedor', key: 'nome' },
                    { header: 'CNPJ', key: 'cnpj' },
                    { header: 'Telefone', key: 'telefone' },
                    { header: 'Email', key: 'email' },
                    { header: 'Categoria', key: 'categoria' },
                    { header: 'Status', key: 'status', render: (val) => (
                      <span className={cn("px-2 py-1 rounded-full text-[10px] font-bold uppercase", 
                        val === 'Ativo' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700")}>
                        {val}
                      </span>
                    )}
                  ]}
                />
              </motion.div>
            )}

            {activePage === 'empenhos' && (
              <motion.div key="empenhos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SimpleListPage 
                  title="Empenhos" 
                  items={[
                    { numero: '2024NE00123', processo: 'PE 045/2023', valor: 'R$ 15.400,00', data: '12/03/2024', status: 'Pago' },
                    { numero: '2024NE00456', processo: 'PE 002/2024', valor: 'R$ 89.900,00', data: '05/04/2024', status: 'Liquidado' },
                    { numero: '2024NE00789', processo: 'PE 012/2024', valor: 'R$ 4.200,00', data: '15/04/2024', status: 'Emitido' }
                  ]}
                  columns={[
                    { header: 'Nº Empenho', key: 'numero' },
                    { header: 'Processo Origem', key: 'processo' },
                    { header: 'Valor', key: 'valor' },
                    { header: 'Data', key: 'data' },
                    { header: 'Situação', key: 'status' }
                  ]}
                />
              </motion.div>
            )}

            {activePage === 'orgaos' && (
              <motion.div key="orgaos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SimpleListPage 
                  title="Órgãos Públicos" 
                  items={Array.from(new Set(processos.map(p => p.orgao))).map(name => ({
                    nome: name,
                    processosCount: processos.filter(p => p.orgao === name).length,
                    vitorias: processos.filter(p => p.orgao === name && p.homologado).length
                  }))}
                  columns={[
                    { header: 'Órgão Público', key: 'nome' },
                    { header: 'Processos Vinculados', key: 'processosCount' },
                    { header: 'Vitórias', key: 'vitorias' }
                  ]}
                />
              </motion.div>
            )}

            {(activePage === 'dashboard' || activePage === 'processos' || activePage === 'pregoes') && (
              <React.Fragment />
            )}
          </AnimatePresence>
        </main>
      </div>

      <NewProcessModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveProcess}
      />
    </div>
  );
}
