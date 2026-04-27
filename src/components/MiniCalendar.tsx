import React from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '../lib/utils';

import { Process } from '../types';

interface MiniCalendarProps {
  processes: Process[];
}

export default function MiniCalendar({ processes }: MiniCalendarProps) {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getEventTypeForDay = (day: Date) => {
    if (!isSameMonth(day, today)) return null;
    
    const dayProcesses = processes.filter(p => isSameDay(new Date(p.data), day));
    if (dayProcesses.length === 0) return null;

    // Prioritize types: pregao > proposta > doc
    if (dayProcesses.some(p => p.tipo === 'pregao')) return 'pregao';
    if (dayProcesses.some(p => p.tipo === 'proposta')) return 'proposta';
    return 'doc';
  };

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['D','S','T','Q','Q','S','S'].map((day, idx) => (
          <div key={`${day}-${idx}`} className="text-[10px] font-mono text-slate-500 text-center uppercase py-1">
            {day}
          </div>
        ))}
        {calendarDays.map((day, idx) => {
          const dayNum = parseInt(format(day, 'd'));
          const eventType = getEventTypeForDay(day);

          return (
            <div 
              key={idx}
              className={cn(
                "h-9 flex flex-col items-center justify-center text-[13px] rounded-lg relative cursor-pointer transition-all hover:bg-surface-2",
                !isSameMonth(day, today) && "text-text-muted",
                isToday(day) && "bg-primary-blue text-white font-bold",
                isSameDay(day, today) && "z-10 shadow-sm"
              )}
            >
              <span>{dayNum}</span>
              {eventType && !isToday(day) && (
                <div className={cn(
                  "absolute bottom-1 w-1 h-1 rounded-full",
                  eventType === 'pregao' ? "bg-primary-blue" :
                  eventType === 'doc' ? "bg-red-500" : "bg-amber-500"
                )} />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 mt-4">
        {[
          { label: 'Pregão', color: 'bg-primary-blue' },
          { label: 'Vencimento', color: 'bg-red-500' },
          { label: 'Proposta', color: 'bg-amber-500' },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
            <div className={cn("w-2 h-2 rounded-full", item.color)} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
