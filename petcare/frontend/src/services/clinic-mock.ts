export interface PublicClinic {
  slug: string;
  name: string;
}

// Temporary data until GET /api/public/clinics/:slug exists (card 29)
const clinics: PublicClinic[] = [{ slug: 'clinica-demo', name: 'Clínica PetCare Demo' }];

export const findClinicBySlug = (slug: string): PublicClinic | undefined =>
  clinics.find((clinic) => clinic.slug === slug);
