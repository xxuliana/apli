import React from 'react';
import { X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProcessType } from '../types';

interface NewProcessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

export default function NewProcessModal({ isOpen, onClose, onSave }: NewProcessModalProps) {
  const [formData, setFormData] = React.useState({
    tipo: 'pregao' as ProcessType,
    nome: '',
    data: '2026-04-20',
    orgao: '',
    alerta: '3',
    obs: ''
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-surface border border-border rounded-[16px] w-full max-w-lg overflow-hidden relative shadow-2xl"
      >
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h3 className="font-sans font-semibold text-[20px] text-[#172B4D]">Novo Registro</h3>
          <button onClick={onClose} className="p-2 hover:bg-surface-2 rounded-lg transition-colors">
            <X className="w-5 h-5 text-text-muted" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-text-muted uppercase tracking-[1px]">Tipo de Registro</label>
            <select 
              value={formData.tipo}
              onChange={e => setFormData({...formData, tipo: e.target.value as ProcessType})}
              className="w-full bg-[#F4F5F7] border border-[#DFE1E6] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-primary-blue transition-all appearance-none"
            >
              <option value="pregao">Pregão / Sessão</option>
              <option value="proposta">Prazo de Proposta</option>
              <option value="doc">Documento de Habilitação</option>
              <option value="certidao">Certidão (FGTS, INSS, etc.)</option>
              <option value="funcionario">Atestado de Funcionário</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-text-muted uppercase tracking-[1px]">Identificação / Objeto</label>
            <input 
              type="text" 
              placeholder="Ex: PE 001/2026 — Materiais"
              className="w-full bg-[#F4F5F7] border border-[#DFE1E6] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-primary-blue transition-all"
              value={formData.nome}
              onChange={e => setFormData({...formData, nome: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-text-muted uppercase tracking-[1px]">Data</label>
              <input 
                type="date" 
                className="w-full bg-[#F4F5F7] border border-[#DFE1E6] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-primary-blue transition-all"
                value={formData.data}
                onChange={e => setFormData({...formData, data: e.target.value})}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold text-text-muted uppercase tracking-[1px]">Órgão</label>
              <input 
                type="text" 
                placeholder="Órgão licitante"
                className="w-full bg-[#F4F5F7] border border-[#DFE1E6] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-primary-blue transition-all"
                value={formData.orgao}
                onChange={e => setFormData({...formData, orgao: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-text-muted uppercase tracking-[1px]">Observações</label>
            <textarea 
              placeholder="Notas adicionais..."
              className="w-full bg-[#F4F5F7] border border-[#DFE1E6] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-primary-blue transition-all h-24 resize-none"
              value={formData.obs}
              onChange={e => setFormData({...formData, obs: e.target.value})}
            />
          </div>
        </div>

        <div className="p-6 bg-surface-2 border-t border-border flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2 text-[14px] font-semibold text-text-secondary hover:bg-[#EBECF0] rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex items-center gap-2 bg-primary-blue hover:bg-[#0047B3] text-white px-8 py-2 rounded-lg text-[14px] font-semibold transition-all shadow-sm"
          >
            <Save className="w-4 h-4" />
            Salvar
          </button>
        </div>
      </motion.div>
    </div>
  );
}
