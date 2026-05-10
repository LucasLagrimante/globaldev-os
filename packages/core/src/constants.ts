import type { ActivityTypeMeta } from './types';

export const ACTIVITY_TYPES: ActivityTypeMeta[] = [
  {
    type: 'private_class',
    label: 'Aula particular',
    shortLabel: 'Private class',
    xp: 5,
    module: 'english',
    description: 'Aula individual com professor ou mentor.'
  },
  {
    type: 'group_class',
    label: 'Aula em grupo',
    shortLabel: 'Group class',
    xp: 3,
    module: 'english',
    description: 'Aula em grupo, conversacao guiada ou turma ao vivo.'
  },
  {
    type: 'speaking_solo',
    label: 'Speaking solo',
    shortLabel: 'Speaking',
    xp: 2,
    module: 'speaking',
    description: 'Pratica gravada, shadowing ou fala livre.'
  },
  {
    type: 'writing_task',
    label: 'Writing task',
    shortLabel: 'Writing',
    xp: 3,
    module: 'writing',
    description: 'Texto tecnico, resposta de entrevista ou post em ingles.'
  },
  {
    type: 'listening',
    label: 'Listening',
    shortLabel: 'Listening',
    xp: 1,
    module: 'listening',
    description: 'Podcast, aula, video tecnico ou call review.'
  },
  {
    type: 'reading',
    label: 'Reading',
    shortLabel: 'Reading',
    xp: 1,
    module: 'reading',
    description: 'Artigo, documentacao, README ou job description em ingles.'
  },
  {
    type: 'linkedin_action',
    label: 'Acao no LinkedIn',
    shortLabel: 'LinkedIn',
    xp: 2,
    module: 'linkedin',
    description: 'Perfil, conteudo, networking ou posicionamento.'
  },
  {
    type: 'interview_practice',
    label: 'Simulado de entrevista',
    shortLabel: 'Interview',
    xp: 4,
    module: 'interviews',
    description: 'Resposta escrita, gravada ou mock interview.'
  },
  {
    type: 'job_application',
    label: 'Aplicacao para vaga',
    shortLabel: 'Application',
    xp: 3,
    module: 'applications',
    description: 'Aplicacao internacional, follow-up ou vaga salva.'
  },
  {
    type: 'correction_review',
    label: 'Revisao de correcao',
    shortLabel: 'Correction',
    xp: 1,
    module: 'corrections',
    description: 'Revisao de erros recorrentes, frases corrigidas ou feedback.'
  },
  {
    type: 'portfolio_update',
    label: 'Atualizacao de portfolio',
    shortLabel: 'Portfolio',
    xp: 3,
    module: 'portfolio',
    description: 'README, case, demo, GitHub profile ou projeto publicado.'
  },
  {
    type: 'resume_update',
    label: 'Atualizacao de curriculo',
    shortLabel: 'Resume',
    xp: 3,
    module: 'resume',
    description: 'CV em ingles, revisao, versao ou feedback aplicado.'
  },
  {
    type: 'networking_action',
    label: 'Networking',
    shortLabel: 'Networking',
    xp: 2,
    module: 'networking',
    description: 'Mensagem para recrutador, comentario relevante ou follow-up.'
  }
];

export const LINKEDIN_CHECKLIST = [
  'Headline em ingles',
  'About em ingles',
  'Experiencias com impacto e metricas',
  'Skills alinhadas com vaga internacional',
  'Projetos destacados',
  'GitHub adicionado',
  'Portfolio/site adicionado',
  'Foto e banner profissionais',
  'Cargo-alvo definido',
  'Stack principal clara',
  'Mercado-alvo definido',
  'Modalidade desejada definida',
  'Bio curta para recrutadores',
  'Post tecnico recente',
  'Case de projeto publicado',
  'Networking semanal com recrutadores'
] as const;

export const MODULE_LABELS = {
  all: 'Todos',
  english: 'English OS',
  speaking: 'Speaking',
  writing: 'Writing',
  listening: 'Listening',
  reading: 'Reading',
  linkedin: 'LinkedIn',
  interviews: 'Interviews',
  applications: 'Applications',
  portfolio: 'Portfolio',
  resume: 'Resume',
  networking: 'Networking',
  corrections: 'Corrections'
} as const;
