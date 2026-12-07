import type { TutorDashboard } from '@/types/pet';

// Fictitious demo data. Care names are placeholders on purpose:
// real protocols only come from the clinic catalog, with source_reference.
const dashboard: TutorDashboard = {
  tutorName: 'Mariana Souza',
  notifications: [
    { id: 1, message: 'Thor: Vacina de exemplo A vence em 5 dias.' },
    { id: 2, message: 'Luna: Antiparasitário de exemplo B está atrasado.' },
  ],
  pets: [
    {
      id: 1,
      name: 'Thor',
      summary: 'Cão • Golden Retriever • Macho',
      birthDate: '2023-04-12',
      timeline: [
        {
          id: 1,
          kind: 'visit',
          date: '2026-11-23',
          title: 'Consulta clínica',
          description: 'Avaliação de rotina (registro de exemplo).',
        },
        {
          id: 2,
          kind: 'care',
          date: '2026-10-10',
          title: 'Antiparasitário de exemplo B',
          description: 'Aplicação registrada pela clínica.',
        },
      ],
      weights: [
        { date: '2026-08-05', weightKg: 30.8 },
        { date: '2026-10-10', weightKg: 31.6 },
        { date: '2026-11-23', weightKg: 32.4 },
      ],
      carePlan: [
        { id: 1, name: 'Vacina de exemplo A', status: 'due_soon', dueOn: '2026-12-12' },
        { id: 2, name: 'Antiparasitário de exemplo B', status: 'up_to_date', dueOn: '2027-01-10' },
        { id: 3, name: 'Vacina de exemplo C', status: 'pending', dueOn: null },
      ],
    },
    {
      id: 2,
      name: 'Luna',
      summary: 'Gata • Sem raça definida • Fêmea',
      birthDate: '2024-09-02',
      timeline: [],
      weights: [{ date: '2026-09-14', weightKg: 4.1 }],
      carePlan: [
        { id: 4, name: 'Antiparasitário de exemplo B', status: 'overdue', dueOn: '2026-12-01' },
      ],
    },
  ],
};

export const fetchTutorDashboard = (): Promise<TutorDashboard> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(dashboard), 300);
  });
