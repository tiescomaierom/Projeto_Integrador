export type CareStatus =
  'not_yet_eligible' | 'pending' | 'up_to_date' | 'due_soon' | 'due_today' | 'overdue';

export interface TimelineEntry {
  id: number;
  kind: 'visit' | 'care';
  date: string;
  title: string;
  description: string;
}

export interface WeightRecord {
  date: string;
  weightKg: number;
}

export interface CarePlanItem {
  id: number;
  name: string;
  status: CareStatus;
  dueOn: string | null;
}

export interface Pet {
  id: number;
  name: string;
  summary: string;
  birthDate: string;
  timeline: TimelineEntry[];
  weights: WeightRecord[];
  carePlan: CarePlanItem[];
}

export interface TutorDashboard {
  tutorName: string;
  notifications: { id: number; message: string }[];
  pets: Pet[];
}
