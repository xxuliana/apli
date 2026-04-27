export type Urgency = 'critico' | 'urgente' | 'atencao' | 'normal';

export type ProcessType = 'pregao' | 'proposta' | 'doc' | 'certidao' | 'funcionario';

export interface Process {
  id: string;
  tipo: ProcessType;
  urgencia: Urgency;
  titulo: string;
  orgao: string;
  data: Date;
  status: string;
  objeto?: string;
  valor?: string;
  homologado?: boolean;
  observacoes?: string;
  portalLink?: string;
  precoMinimo?: string;
  margemLucro?: string;
  historicoLances?: string;
  responsavel?: string;
  posicao?: string;
  uasg?: string;
}

export interface QualificationDoc {
  id: string;
  nome: string;
  diasRestantes: number;
  tipo: 'vencido' | 'critico' | 'urgente' | 'ok';
}

export interface Notification {
  id: string;
  tipo: Urgency | 'info' | 'ok';
  unread: boolean;
  titulo: string;
  desc: string;
  tempo: string;
}
