// Dados-padrão usados enquanto o banco (schema.sql) não estiver criado,
// para o site nunca ficar vazio. Quando as tabelas existirem, os dados
// reais do Supabase têm prioridade.

export const DEFAULT_SERVICES = [
  { id: 'd1', name: 'Volume Brasileiro', description: 'Técnica fio a fio com leques leves e naturais.', duration_min: 120, price: 150, category: 'cilios' },
  { id: 'd2', name: 'Mega Volume Egípcio', description: 'Volume marcante e preenchido para olhar dramático.', duration_min: 150, price: 180, category: 'cilios' },
  { id: 'd3', name: 'Capping · retenção +30 dias', description: 'Técnica de capping para máxima retenção e durabilidade.', duration_min: 120, price: 170, category: 'cilios' },
  { id: 'd4', name: 'Design de Sobrancelhas', description: 'Design personalizado com mapeamento facial.', duration_min: 45, price: 50, category: 'brow' },
  { id: 'd5', name: 'Design + Henna', description: 'Design de sobrancelhas com aplicação de henna.', duration_min: 60, price: 70, category: 'brow' },
  { id: 'd6', name: 'Curso de Extensão de Cílios', description: 'Formação completa para se tornar Lash Designer.', duration_min: 480, price: 1200, category: 'curso' },
]

// weekday: 0=domingo ... 6=sábado. (Ter–Sáb por padrão.)
export const DEFAULT_AVAILABILITY = [
  { weekday: 2, start_time: '09:00', end_time: '18:00', slot_min: 30, active: true },
  { weekday: 3, start_time: '09:00', end_time: '18:00', slot_min: 30, active: true },
  { weekday: 4, start_time: '09:00', end_time: '18:00', slot_min: 30, active: true },
  { weekday: 5, start_time: '09:00', end_time: '18:00', slot_min: 30, active: true },
  { weekday: 6, start_time: '09:00', end_time: '16:00', slot_min: 30, active: true },
]
