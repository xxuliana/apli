import React from 'react';
import { LayoutDashboard, ClipboardList, Bell, FileText, ShieldCheck, Factory, Users, Trophy, Wallet, Landmark, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Principal' },
  { id: 'processos', label: 'Processos', icon: ClipboardList, badge: 12, section: 'Principal' },
  { id: 'pregoes', label: 'Pregões / Sessões', icon: Bell, badge: 3, badgeColor: 'bg-orange-500', section: 'Principal' },
  { id: 'propostas', label: 'Propostas', icon: FileText, badge: 2, badgeColor: 'bg-orange-500', section: 'Principal' },
  
  { id: 'documentos', label: 'Documentos', icon: ShieldCheck, badge: 1, section: 'Habilitação' },
  { id: 'certidoes', label: 'Certidões', icon: Landmark, badge: 4, badgeColor: 'bg-orange-500', section: 'Habilitação' },
  { id: 'fornecedores', label: 'Fornecedores', icon: Factory, section: 'Habilitação' },
  
  { id: 'funcionarios', label: 'Funcionários', icon: Users, section: 'Empresa' },
  { id: 'vencedores', label: 'Proc. Vencedores', icon: Trophy, badge: 8, badgeColor: 'bg-emerald-500', section: 'Empresa' },
  { id: 'empenhos', label: 'Empenhos', icon: Wallet, section: 'Empresa' },
  { id: 'orgaos', label: 'Órgãos Públicos', icon: Landmark, section: 'Empresa' },
];

export default function Sidebar({ activePage, setActivePage, isOpen, setIsOpen }: SidebarProps) {
  const sections = Array.from(new Set(navItems.map(item => item.section)));

  return (
    <aside className={cn(
      "fixed top-0 left-0 h-screen bg-surface border-r border-border z-[100] transition-transform duration-300 w-[260px]",
      isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
    )}>
      <div className="py-8 px-8 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary-blue rounded-lg flex items-center justify-center text-lg shrink-0">
          ⚖️
        </div>
        <div>
          <h1 className="font-sans font-bold text-[20px] tracking-tight leading-tight text-[#091E42]">
            LicitaGestão
          </h1>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 custom-scrollbar h-[calc(100vh-140px)]">
        {sections.map(section => (
          <div key={section} className="mb-6">
            <h2 className="px-4 mb-2 text-[11px] font-bold text-text-muted uppercase tracking-[1px]">
              {section}
            </h2>
            <div className="space-y-1">
              {navItems.filter(item => item.section === section).map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    if (window.innerWidth < 768) setIsOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-medium transition-all duration-150 group",
                    activePage === item.id 
                      ? "bg-surface-3 text-primary-blue font-semibold" 
                      : "text-text-secondary hover:bg-surface-2 hover:text-text-main border border-transparent"
                  )}
                >
                  <item.icon className={cn("w-4 h-4", activePage === item.id ? "text-primary-blue" : "text-text-secondary")} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={cn(
                      "px-1.5 min-w-[20px] py-0.5 rounded-full text-[10px] font-mono font-medium text-white text-center",
                      item.badgeColor || "bg-slate-700"
                    )}>
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-surface-2 transition-colors cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-[#DEEBFF] text-primary-blue flex items-center justify-center font-bold text-sm">
            GE
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-text-main truncate">Marcus Gestão</p>
            <p className="text-[12px] text-text-muted">Administrador</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
