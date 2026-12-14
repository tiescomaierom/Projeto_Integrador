import { apiClient } from '@/services/api-client';
import type {
  Breed,
  CarePlan,
  CareProduct,
  CareRecordInput,
  ClinicData,
  ClinicProfile,
  LoginResponse,
  NotificationItem,
  Pet,
  PetDetail,
  PetInput,
  ProductType,
  PublicClinic,
  Species,
  TimelineAttachment,
  TimelineEntry,
  TutorDetail,
  TutorInput,
  TutorListItem,
  TutorWithTemporaryPassword,
  UpcomingCareItem,
  UserProfile,
  VeterinarianData,
  VetVisitInput,
  WeightPoint,
  WeightRecordInput,
} from '@/types/api';

// Uma função por rota da API. As telas só chamam estas funções.

const saveBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

// Autenticação
export const login = async (clinicSlug: string, identifier: string, password: string) =>
  (await apiClient.post<LoginResponse>('/auth/login', { clinicSlug, identifier, password })).data;

export const fetchMe = async () => (await apiClient.get<UserProfile>('/auth/me')).data;

export const changePassword = async (currentPassword: string, newPassword: string) =>
  (await apiClient.post<LoginResponse>('/auth/change-password', { currentPassword, newPassword }))
    .data;

// Clínica
export const fetchPublicClinic = async (slug: string) =>
  (await apiClient.get<PublicClinic>(`/public/clinics/${encodeURIComponent(slug)}`)).data;

export const fetchClinicProfile = async () =>
  (await apiClient.get<ClinicProfile>('/clinic/profile')).data;

export const updateClinicProfile = async (payload: {
  clinic: Partial<ClinicData>;
  veterinarian: Partial<VeterinarianData>;
}) => (await apiClient.patch<ClinicProfile>('/clinic/profile', payload)).data;

// Tutores (admin)
export const fetchTutors = async (search?: string) =>
  (await apiClient.get<TutorListItem[]>('/tutors', { params: search ? { search } : {} })).data;

export const fetchTutor = async (id: number) =>
  (await apiClient.get<TutorDetail>(`/tutors/${id}`)).data;

export const createTutor = async (payload: TutorInput) =>
  (await apiClient.post<TutorWithTemporaryPassword>('/tutors', payload)).data;

export const updateTutor = async (id: number, payload: Partial<TutorInput>) =>
  (await apiClient.patch<UserProfile>(`/tutors/${id}`, payload)).data;

export const resetTutorPassword = async (id: number) =>
  (await apiClient.post<TutorWithTemporaryPassword>(`/tutors/${id}/reset-password`)).data;

// Catálogo
export const fetchSpecies = async () => (await apiClient.get<Species[]>('/species')).data;

export const fetchBreeds = async (speciesId: number) =>
  (await apiClient.get<Breed[]>('/breeds', { params: { speciesId } })).data;

export const fetchCareProducts = async (type?: ProductType) =>
  (await apiClient.get<CareProduct[]>('/care-products', { params: type ? { type } : {} })).data;

// Pets
export const fetchPets = async () => (await apiClient.get<Pet[]>('/pets')).data;

export const fetchPet = async (id: number) => (await apiClient.get<PetDetail>(`/pets/${id}`)).data;

export const createPet = async (tutorId: number, payload: PetInput) =>
  (await apiClient.post<Pet>(`/tutors/${tutorId}/pets`, payload)).data;

export const fetchTimeline = async (petId: number) =>
  (await apiClient.get<TimelineEntry[]>(`/pets/${petId}/timeline`)).data;

export const fetchWeights = async (petId: number) =>
  (await apiClient.get<WeightPoint[]>(`/pets/${petId}/weights`)).data;

export const fetchUpcomingCare = async (petId: number) =>
  (await apiClient.get<UpcomingCareItem[]>(`/pets/${petId}/upcoming-care`)).data;

// Registros (admin, WF-13)
export const createCareRecord = async (petId: number, payload: CareRecordInput) =>
  (await apiClient.post(`/pets/${petId}/care-records`, payload)).data;

export const createWeightRecord = async (petId: number, payload: WeightRecordInput) =>
  (await apiClient.post(`/pets/${petId}/weight-records`, payload)).data;

// Consulta vai como multipart, para levar a receita em PDF junto
export const createVetVisit = async (petId: number, payload: VetVisitInput) => {
  const form = new FormData();
  form.append('visitedOn', payload.visitedOn);
  form.append('notes', payload.notes);
  form.append('veterinarianName', payload.veterinarianName);
  if (payload.reason) {
    form.append('reason', payload.reason);
  }
  if (payload.prescription) {
    form.append('prescription', payload.prescription);
  }
  return (await apiClient.post(`/pets/${petId}/vet-visits`, form)).data;
};

// Baixa a receita com o token (não há URL pública do arquivo)
export const downloadAttachment = async (attachment: TimelineAttachment): Promise<void> => {
  const response = await apiClient.get<Blob>(
    `/vet-visits/${attachment.visitId}/attachments/${attachment.id}`,
    { responseType: 'blob' },
  );
  saveBlob(response.data, attachment.fileName);
};

export const fetchCarePlan = async (petId: number) =>
  (await apiClient.get<CarePlan>(`/pets/${petId}/care-plan`)).data;

// PDF do atendimento, gerado pela API na hora
export const downloadVisitReport = async (visitId: number): Promise<void> => {
  const response = await apiClient.get<Blob>(`/vet-visits/${visitId}/report`, {
    responseType: 'blob',
  });
  saveBlob(response.data, `atendimento-${visitId}.pdf`);
};

// Assinatura ou carimbo do veterinário responsável (PNG)
export const uploadSignature = async (file: File) => {
  const form = new FormData();
  form.append('signature', file);
  return (await apiClient.put<ClinicProfile>('/clinic/signature', form)).data;
};

export const fetchSignature = async (): Promise<Blob> =>
  (await apiClient.get<Blob>('/clinic/signature', { responseType: 'blob' })).data;

// Notificações (tutor)
export const fetchNotifications = async () =>
  (await apiClient.get<NotificationItem[]>('/notifications')).data;

export const markNotificationAsRead = async (id: number) =>
  (await apiClient.patch<NotificationItem>(`/notifications/${id}/read`)).data;
