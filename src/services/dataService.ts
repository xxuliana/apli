
import Papa from 'papaparse';
import axios from 'axios';
import { Process, QualificationDoc, ProcessType } from '../types';
import { parse, isValid, differenceInDays } from 'date-fns';

const GUIA_URL = 'https://docs.google.com/spreadsheets/d/1tdPwrPSNT3nsv9-eeVCSSTNgy_mmAnz61MXkFPr71CI/export?format=csv';
const DOCS_URL = 'https://docs.google.com/spreadsheets/d/1mUVCigO2B3Ls55zjS9D_ijcnZItbNtn48mq87Qg94BU/export?format=csv';

const getProxyUrl = (target: string) => `/api/sheet-data?url=${encodeURIComponent(target)}`;

const mapTipo = (modalidade: string, descricao: string): ProcessType => {
  const text = (modalidade + ' ' + descricao).toLowerCase();
  if (text.includes('pregao') || text.includes('sessão')) return 'pregao';
  if (text.includes('proposta')) return 'proposta';
  if (text.includes('certidão') || text.includes('fgts') || text.includes('inss')) return 'certidao';
  if (text.includes('funcionario')) return 'funcionario';
  return 'doc';
};

export const fetchProcesses = async (): Promise<Process[]> => {
  try {
    const response = await axios.get(getProxyUrl(GUIA_URL));
    const results = Papa.parse(response.data, {
      header: true,
      skipEmptyLines: true,
    });

    const data = results.data as any[];
    return data
      .filter(row => row['Nº PROCESSO'] || row['DESCRIÇÃO'])
      .map((row, idx) => {
        const rawDateStr = row['DATA ABERTURA CERTAME'] || '';
        let date = new Date();
        let validDate = false;

        if (rawDateStr) {
          // Handle format "dd/MM/yyyy às HHh"
          const cleanDateStr = rawDateStr.replace(' às ', ' ').replace('h', '').trim();
          const parsedDate = parse(cleanDateStr, 'dd/MM/yyyy HH', new Date());
          
          if (isValid(parsedDate)) {
            date = parsedDate;
            validDate = true;
          } else {
            // Fallback to just date
            const datePart = rawDateStr.split(' ')[0];
            const fallbackDate = parse(datePart, 'dd/MM/yyyy', new Date());
            if (isValid(fallbackDate)) {
              date = fallbackDate;
              validDate = true;
            }
          }
        }

        return {
          id: row['Nº PROCESSO'] ? `${row['Nº PROCESSO']}-${idx}` : `proc-${idx}`,
          tipo: mapTipo(row['MODALIDADE'], row['DESCRIÇÃO']),
          urgencia: row['STATUS'] === 'URGENTE' ? 'urgente' : 'normal',
          titulo: (row['DESCRIÇÃO'] || row['OBJETO'] || 'Sem título').substring(0, 120),
          orgao: row['ÓRGÃO'] || 'Sem órgão',
          data: date,
          status: row['STATUS'] || 'Pendente',
          objeto: row['OBJETO'],
          valor: row['PREÇO TOTAL'],
          homologado: row['HOMOLOGADO'] === 'TRUE' || row['VENCEU'] === 'TRUE',
          observacoes: row['OBSERVAÇÕES'] || row['OBS'] || row['OBSERVACOES'],
          portalLink: row['LINK PORTAL'] || row['LINK'] || row['PORTAL'],
          precoMinimo: row['PREÇO MÍNIMO'] || row['MINIMO'],
          margemLucro: row['MARGEM'] || row['LUCRO'],
          historicoLances: row['HISTÓRICO'] || row['LANCE VENCEDOR'],
          responsavel: row['RESPONSÁVEL DO PROCESSO'] || row['RESPONSÁVEL'],
          posicao: row['POSIÇÃO'] || row['POSICAO'],
          uasg: row['UASG']
        };
      });
  } catch (error) {
    console.error('Error fetching processes:', error);
    return [];
  }
};

export const fetchDocs = async (): Promise<QualificationDoc[]> => {
  try {
    const response = await axios.get(getProxyUrl(DOCS_URL));
    // The second CSV has a header on the second line
    const lines = response.data.split('\n');
    const csvContent = lines.slice(1).join('\n');

    const results = Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
    });

    const data = results.data as any[];
    return data
      .filter(row => row['DESCRIÇÃO'] && row['VALIDADE'])
      .map((row, idx) => {
        const valStr = row['VALIDADE'];
        let dias = 0;
        let tipo: QualificationDoc['tipo'] = 'ok';

        if (valStr && valStr !== '-') {
          const parsedDate = parse(valStr, 'dd/MM/yyyy', new Date());
          if (isValid(parsedDate)) {
            dias = differenceInDays(parsedDate, new Date());
          }
        }

        if (dias < 0) tipo = 'vencido';
        else if (dias <= 7) tipo = 'critico';
        else if (dias <= 15) tipo = 'urgente';

        return {
          id: `doc-${idx}-${row['Nº Ord.'] || 'unnamed'}`,
          nome: row['DESCRIÇÃO'],
          diasRestantes: dias,
          tipo
        };
      });
  } catch (error) {
    console.error('Error fetching docs:', error);
    return [];
  }
};
