// Formatos que a API do PetCare devolve (espelham os DTOs de resposta do backend)

export type Role = 'dev' | 'admin' | 'user';
export type SizeCategory = 'small' | 'medium' | 'large' | 'giant';
export type ProductType = 'vaccine' | 'dewormer' | 'flea_tick' | 'medication';
export type DueStatus = 'overdue' | 'due_today' | 'due_soon' | 'up_to_date';
// Todos os status do Plano de Cuidados (os dois primeiros chegam com o plano completo)
export type CareStatus = 'not_yet_eligible' | 'pending' | DueStatus;

export interface UserProfile {
  id: number;
  name: string;
  role: Role;
  email: string | null;
  cpf: string | null;
  whatsapp: string | null;
  address: string | null;
  notifyVaccineWhatsapp: boolean;
  notifyVisitEmail: boolean;
  crmv: string | null;
  crmvState: string | null;
  specialties: string | null;
  mustChangePassword: boolean;
  isActive: boolean;
  createdAt: string;
  clinic: { slug: string; name: string } | null;
}

export interface LoginResponse {
  accessToken: string;
  user: UserProfile;
}

export interface PublicClinic {
  slug: string;
  name: string;
  logoPath: string | null;
}

export interface ClinicData {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  cnpj: string | null;
  logoPath: string | null;
  phone: string | null;
  emergencyPhone: string | null;
  email: string | null;
  addressLine: string | null;
  city: string | null;
  state: string | null;
  isOnCall24h: boolean;
  slotDurationMinutes: number;
  weekdaysOpenAt: string | null;
  weekdaysCloseAt: string | null;
  saturdayOpenAt: string | null;
  saturdayCloseAt: string | null;
}

export interface VeterinarianData {
  name: string;
  crmv: string | null;
  crmvState: string | null;
  specialties: string | null;
  hasSignature: boolean;
}

export interface ClinicProfile {
  clinic: ClinicData;
  veterinarian: VeterinarianData;
}

export interface TutorListItem extends UserProfile {
  petsCount: number;
}

export interface TutorInput {
  name: string;
  cpf: string;
  whatsapp: string;
  email: string | null;
  address: string | null;
  notifyVaccineWhatsapp: boolean;
  notifyVisitEmail: boolean;
}

export interface TutorWithTemporaryPassword {
  tutor: UserProfile;
  temporaryPassword: string;
}

export interface Pet {
  id: number;
  tutorId: number;
  name: string;
  sex: 'male' | 'female';
  birthDate: string;
  birthDateIsEstimated: boolean;
  ageMonths: number;
  species: { id: number; code: string; name: string };
  breed: { id: number; name: string } | null;
  sizeCategory: SizeCategory | null;
  neutered: boolean;
  specialNeed: string | null;
  microchipCode: string | null;
  notes: string | null;
}

export interface PetDetail extends Pet {
  tutorName: string;
}

export interface TutorDetail {
  tutor: UserProfile;
  pets: Pet[];
}

export interface PetInput {
  name: string;
  speciesId: number;
  breedId: number | null;
  sex: 'male' | 'female';
  birthDate: string;
  birthDateIsEstimated: boolean;
  sizeCategory: SizeCategory | null;
  neutered: boolean;
  specialNeed: string | null;
  microchipCode: string | null;
  notes: string | null;
}

export interface Species {
  id: number;
  code: string;
  name: string;
}

export interface Breed {
  id: number;
  speciesId: number;
  name: string;
  sizeCategory: SizeCategory | null;
}

export interface CareProduct {
  id: number;
  type: ProductType;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface TimelineAttachment {
  id: number;
  visitId: number;
  fileName: string;
  sizeBytes: number;
}

export interface TimelineEntry {
  id: string;
  kind: 'care' | 'weight' | 'visit';
  date: string;
  title: string;
  description: string | null;
  veterinarianName: string | null;
  // Só nas consultas: baixa o PDF do atendimento
  visitId?: number;
  attachments: TimelineAttachment[];
}

export interface WeightPoint {
  date: string;
  weightKg: number;
}

export interface UpcomingCareItem {
  careRecordId: number;
  productName: string;
  productType: ProductType;
  lastAppliedOn: string;
  doseNumber: number;
  dueOn: string;
  status: DueStatus;
}

export interface NotificationItem {
  id: number;
  petId: number;
  kind: 'upcoming' | 'due_today' | 'overdue' | 'document_available';
  title: string;
  message: string;
  dueOn: string | null;
  read: boolean;
}

export interface CareRecordInput {
  productId: number;
  appliedOn: string;
  doseNumber: number;
  nextDueOn?: string;
  batchNumber?: string;
  veterinarianName?: string;
  notes?: string;
}

export interface WeightRecordInput {
  weighedOn: string;
  weightKg: number;
  notes?: string;
}

export interface VetVisitInput {
  visitedOn: string;
  reason?: string;
  notes: string;
  veterinarianName: string;
  prescription?: File | null;
}

export interface CarePlanItem {
  productId: number;
  productName: string;
  productType: ProductType;
  isCore: boolean;
  status: CareStatus;
  dueOn: string | null;
  lastAppliedOn: string | null;
  doseNumber: number | null;
  seriesDoses: number;
  notes: string | null;
  sourceReference: string;
}

export interface CarePlanFood {
  id: number;
  name: string;
  description: string | null;
  feedingNotes: string | null;
  sourceReference: string;
  score: number;
}

export interface CarePlan {
  notice: string;
  items: CarePlanItem[];
  lifeStage: { name: string; sourceReference: string } | null;
  foods: CarePlanFood[];
}
