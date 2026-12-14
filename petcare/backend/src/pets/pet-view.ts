import { ageInMonths } from '../common/rules/date.rules';
import type { Pet } from '../database/entities/pet.entity';

// Formato do pet que sai da API (lista e detalhe)
export interface PetView {
  id: number;
  tutorId: number;
  name: string;
  sex: Pet['sex'];
  birthDate: string;
  birthDateIsEstimated: boolean;
  ageMonths: number;
  species: { id: number; code: string; name: string };
  breed: { id: number; name: string } | null;
  sizeCategory: Pet['sizeCategory'];
  neutered: boolean;
  specialNeed: string | null;
  microchipCode: string | null;
  notes: string | null;
}

// Espera o pet carregado com as relações species e breed
export const toPetView = (pet: Pet, today: string): PetView => ({
  id: pet.id,
  tutorId: pet.userId,
  name: pet.name,
  sex: pet.sex,
  birthDate: pet.birthDate,
  birthDateIsEstimated: pet.birthDateIsEstimated,
  ageMonths: ageInMonths(pet.birthDate, today),
  species: { id: pet.species.id, code: pet.species.code, name: pet.species.name },
  breed: pet.breed ? { id: pet.breed.id, name: pet.breed.name } : null,
  sizeCategory: pet.sizeCategory,
  neutered: pet.neutered,
  specialNeed: pet.specialNeed,
  microchipCode: pet.microchipCode,
  notes: pet.notes,
});
