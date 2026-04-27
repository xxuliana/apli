import React from 'react';
import { Menu, Plus, Bell, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TopbarProps {
  onMenuClick: () => void;
  onNewProcess: () => void;
  onAlertsClick: () => void;
  hasUnread: boolean;
  title: string;
}

export default function Topbar({ onMenuClick, onNewProcess, onAlertsClick, hasUnread, title }: TopbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-surface border-b border-border px-10 h-20 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <button 
          onClick={onMenuClick}
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg bg-surface-2 border border-border hover:bg-surface-3 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-sans font-semibold text-[24px] text-[#172B4D]">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center relative group min-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted group-focus-within:text-primary-blue transition-colors" />
          <input 
            type="text" 
            placeholder="Pesquisar..."
            className="w-full bg-surface-2 border border-border rounded-lg py-2 pl-10 pr-4 text-[14px] focus:outline-none focus:border-primary-blue focus:bg-surface transition-all placeholder:text-text-muted"
          />
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={onNewProcess}
            className="hidden sm:flex items-center gap-2 bg-primary-blue text-white hover:bg-[#0047B3] transition-all px-4 py-2 rounded-lg text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Novo</span>
          </button>
          
          <button
            onClick={onAlertsClick}
            className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-surface-2 border border-border hover:bg-surface-3 transition-all group"
          >
            <Bell className="w-5 h-5 text-text-muted group-hover:text-text-main transition-colors" />
            {hasUnread && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-surface" />
            )}
          </button>

          <div className="flex items-center gap-3 pl-4 border-l border-border h-8">
            <span className="text-[14px] font-medium text-text-secondary hidden sm:inline">Marcus Richardson</span>
            <div className="w-9 h-9 rounded-full bg-[#DEEBFF] text-primary-blue flex items-center justify-center font-bold text-[14px]">
              MR
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
