import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface DashboardCardProps {
  label: string;
  value: string | number;
  subValue: string;
  icon: LucideIcon;
  variant: 'blue' | 'red' | 'gold' | 'green';
  delay?: number;
}

const variants = {
  blue: {
    border: 'before:bg-gradient-to-r before:from-blue-500 before:to-cyan-500',
    text: 'text-blue-500',
    bg: 'bg-blue-500/10'
  },
  red: {
    border: 'before:bg-gradient-to-r before:from-red-500 before:to-orange-500',
    text: 'text-red-500',
    bg: 'bg-red-500/10'
  },
  gold: {
    border: 'before:bg-gradient-to-r before:from-amber-500 before:to-yellow-500',
    text: 'text-amber-500',
    bg: 'bg-amber-500/10'
  },
  green: {
    border: 'before:bg-gradient-to-r before:from-emerald-500 before:to-green-500',
    text: 'text-emerald-500',
    bg: 'bg-emerald-500/10'
  }
};

export default function DashboardCard({ label, value, subValue, icon: Icon, variant, delay = 0 }: DashboardCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1 }}
      className="bg-surface border border-border rounded-[16px] p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[12px] font-bold text-text-muted uppercase tracking-[1px]">
            {label}
          </span>
          <Icon className={cn("w-4 h-4", 
            variant === 'blue' ? 'text-primary-blue' : 
            variant === 'red' ? 'text-red-600' : 
            variant === 'gold' ? 'text-amber-600' : 'text-emerald-600'
          )} />
        </div>
        
        <div className="text-[32px] font-semibold text-[#172B4D] leading-none">
          {value}
        </div>
      </div>
      
      <p className={cn("text-[13px] mt-4 font-medium", 
        variant === 'green' ? 'text-[#22A06B]' : 'text-text-muted'
      )}>
        {subValue}
      </p>
    </motion.div>
  );
}
