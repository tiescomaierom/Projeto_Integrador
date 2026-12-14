// Curated rows with status "ok" from the three Card 18 workbooks.
export type SizeCategory = 'small' | 'medium' | 'large' | 'giant';
export type CareProductType = 'vaccine' | 'dewormer' | 'flea_tick' | 'medication';

export interface BreedSeed {
  speciesCode: string;
  name: string;
  sizeCategory: SizeCategory | null;
}

export const breedSeeds: BreedSeed[] = [
  {
    speciesCode: 'dog',
    name: 'SRD (sem raça definida)',
    sizeCategory: null,
  },
  {
    speciesCode: 'dog',
    name: 'Shih Tzu',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Yorkshire Terrier',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Spitz Alemão (Lulu da Pomerânia)',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Lhasa Apso',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Golden Retriever',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Pinscher',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Dachshund',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Pug',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Maltês',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Pit Bull',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Poodle',
    sizeCategory: null,
  },
  {
    speciesCode: 'dog',
    name: 'Pastor Alemão',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Labrador Retriever',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Beagle',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Rottweiler',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Border Collie',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Bulldog Francês',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Bulldog Inglês',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Chihuahua',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Boxer',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Husky Siberiano',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Dobermann',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Cocker Spaniel Inglês',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Schnauzer Miniatura',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Akita',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Chow Chow',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Dálmata',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Basset Hound',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Bichon Frisé',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Pastor Belga Malinois',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Shar-Pei',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Weimaraner',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Cavalier King Charles Spaniel',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Jack Russell Terrier',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'West Highland White Terrier',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Boston Terrier',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Pequinês',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Shiba Inu',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Fox Paulistinha (Terrier Brasileiro)',
    sizeCategory: 'small',
  },
  {
    speciesCode: 'dog',
    name: 'Welsh Corgi Pembroke',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Whippet',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Bull Terrier',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'American Bully',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Pastor Australiano',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Samoieda',
    sizeCategory: 'medium',
  },
  {
    speciesCode: 'dog',
    name: 'Buldogue Campeiro',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Bernese',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Cane Corso',
    sizeCategory: 'large',
  },
  {
    speciesCode: 'dog',
    name: 'Fila Brasileiro',
    sizeCategory: 'giant',
  },
  {
    speciesCode: 'dog',
    name: 'Dogue Alemão',
    sizeCategory: 'giant',
  },
  {
    speciesCode: 'dog',
    name: 'São Bernardo',
    sizeCategory: 'giant',
  },
  {
    speciesCode: 'dog',
    name: 'Mastiff Inglês',
    sizeCategory: 'giant',
  },
  {
    speciesCode: 'dog',
    name: 'Terra-nova',
    sizeCategory: 'giant',
  },
  {
    speciesCode: 'cat',
    name: 'SRD (sem raça definida)',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Siamês',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Persa',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Maine Coon',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Angorá Turco',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Ragdoll',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Angorá',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'American Shorthair',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Bombaim',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Azul Russo',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Bengal',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Sphynx',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'British Shorthair',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Exótico (Exotic Shorthair)',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Himalaio',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Sagrado da Birmânia',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Burmês',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Abissínio',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Norueguês da Floresta',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Siberiano',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Scottish Fold',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Devon Rex',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Cornish Rex',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Oriental',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Chartreux',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Ragamuffin',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Somali',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Tonquinês',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Savannah',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Manx',
    sizeCategory: null,
  },
  {
    speciesCode: 'cat',
    name: 'Bobtail Japonês',
    sizeCategory: null,
  },
];

export interface LifeStageSeed {
  speciesCode: string;
  name: string;
  sizeCategory: SizeCategory | null;
  minAgeMonths: number;
  maxAgeMonths: number | null;
  sourceReference: string;
}

export const lifeStageSeeds: LifeStageSeed[] = [
  {
    speciesCode: 'dog',
    name: 'Filhote',
    sizeCategory: 'small',
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference:
      'MSD Veterinary Manual (fim do crescimento 8–12 meses em porte pequeno/médio); AAHA 2019 Canine Life Stage Guidelines',
  },
  {
    speciesCode: 'dog',
    name: 'Filhote',
    sizeCategory: 'medium',
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference:
      'MSD Veterinary Manual (fim do crescimento 8–12 meses em porte pequeno/médio); AAHA 2019 Canine Life Stage Guidelines',
  },
  {
    speciesCode: 'dog',
    name: 'Filhote',
    sizeCategory: 'large',
    minAgeMonths: 0,
    maxAgeMonths: 18,
    sourceReference:
      'VCA/CAVN (ração de crescimento até ~18 meses em porte grande); MSD Veterinary Manual (10–16 meses)',
  },
  {
    speciesCode: 'dog',
    name: 'Filhote',
    sizeCategory: 'giant',
    minAgeMonths: 0,
    maxAgeMonths: 24,
    sourceReference: 'VCA/CAVN (ração de crescimento até ~24 meses em porte gigante)',
  },
  {
    speciesCode: 'dog',
    name: 'Adulto',
    sizeCategory: 'small',
    minAgeMonths: 12,
    maxAgeMonths: 96,
    sourceReference:
      'MSD Veterinary Manual; AVMA – Senior pets (idoso a partir de 8–11 anos em porte pequeno)',
  },
  {
    speciesCode: 'dog',
    name: 'Adulto',
    sizeCategory: 'medium',
    minAgeMonths: 12,
    maxAgeMonths: 96,
    sourceReference:
      'MSD Veterinary Manual; AVMA – Senior pets (idoso a partir de 8–10 anos em porte médio)',
  },
  {
    speciesCode: 'dog',
    name: 'Adulto',
    sizeCategory: 'large',
    minAgeMonths: 18,
    maxAgeMonths: 96,
    sourceReference: 'VCA/CAVN; AVMA – Senior pets (idoso a partir de 8–9 anos em porte grande)',
  },
  {
    speciesCode: 'dog',
    name: 'Adulto',
    sizeCategory: 'giant',
    minAgeMonths: 24,
    maxAgeMonths: 72,
    sourceReference: 'VCA/CAVN; AVMA – Senior pets (idoso a partir de 6–7 anos em porte gigante)',
  },
  {
    speciesCode: 'dog',
    name: 'Idoso',
    sizeCategory: 'small',
    minAgeMonths: 96,
    maxAgeMonths: null,
    sourceReference: 'AVMA – Senior pets; AAHA 2019 (idoso = últimos 25% da expectativa de vida)',
  },
  {
    speciesCode: 'dog',
    name: 'Idoso',
    sizeCategory: 'medium',
    minAgeMonths: 96,
    maxAgeMonths: null,
    sourceReference: 'AVMA – Senior pets; AAHA 2019 (idoso = últimos 25% da expectativa de vida)',
  },
  {
    speciesCode: 'dog',
    name: 'Idoso',
    sizeCategory: 'large',
    minAgeMonths: 96,
    maxAgeMonths: null,
    sourceReference: 'AVMA – Senior pets; AAHA 2019 (idoso = últimos 25% da expectativa de vida)',
  },
  {
    speciesCode: 'dog',
    name: 'Idoso',
    sizeCategory: 'giant',
    minAgeMonths: 72,
    maxAgeMonths: null,
    sourceReference: 'AVMA – Senior pets; AAHA 2019 (idoso = últimos 25% da expectativa de vida)',
  },
  {
    speciesCode: 'cat',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'cat',
    name: 'Adulto jovem',
    sizeCategory: null,
    minAgeMonths: 12,
    maxAgeMonths: 84,
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'cat',
    name: 'Adulto maduro',
    sizeCategory: null,
    minAgeMonths: 84,
    maxAgeMonths: 120,
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'cat',
    name: 'Idoso',
    sizeCategory: null,
    minAgeMonths: 120,
    maxAgeMonths: null,
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'rabbit',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 5,
    sourceReference: 'LafeberVet – ficha de coelho',
  },
  {
    speciesCode: 'rabbit',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 5,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de coelho',
  },
  {
    speciesCode: 'guinea_pig',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 4,
    sourceReference: 'LafeberVet – ficha de porquinho-da-índia',
  },
  {
    speciesCode: 'guinea_pig',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 4,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de porquinho-da-índia',
  },
  {
    speciesCode: 'hamster',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 2,
    sourceReference: 'LafeberVet – ficha de hamster',
  },
  {
    speciesCode: 'hamster',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 2,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de hamster',
  },
  {
    speciesCode: 'chinchilla',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 8,
    sourceReference: 'LafeberVet – ficha de chinchila',
  },
  {
    speciesCode: 'chinchilla',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 8,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de chinchila',
  },
  {
    speciesCode: 'gerbil',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 3,
    sourceReference: 'LafeberVet – ficha de gerbil',
  },
  {
    speciesCode: 'gerbil',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 3,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de gerbil',
  },
  {
    speciesCode: 'rat',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 3,
    sourceReference: 'LafeberVet – ficha de rato',
  },
  {
    speciesCode: 'rat',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 3,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de rato',
  },
  {
    speciesCode: 'ferret',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference: 'LafeberVet – ficha de furão',
  },
  {
    speciesCode: 'ferret',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 12,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de furão',
  },
  {
    speciesCode: 'cockatiel',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference: 'LafeberVet – ficha de calopsita',
  },
  {
    speciesCode: 'cockatiel',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 12,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de calopsita',
  },
  {
    speciesCode: 'budgerigar',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 6,
    sourceReference: 'Petco; FirstVet – periquito-australiano',
  },
  {
    speciesCode: 'budgerigar',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 6,
    maxAgeMonths: null,
    sourceReference: 'Petco; FirstVet – periquito-australiano',
  },
  {
    speciesCode: 'lovebird',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference: 'LafeberVet – ficha de agapornis',
  },
  {
    speciesCode: 'lovebird',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 12,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de agapornis',
  },
  {
    speciesCode: 'canary',
    name: 'Filhote',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 12,
    sourceReference: 'LafeberVet – ficha de canário',
  },
  {
    speciesCode: 'canary',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 12,
    maxAgeMonths: null,
    sourceReference: 'LafeberVet – ficha de canário',
  },
  {
    speciesCode: 'tortoise',
    name: 'Juvenil',
    sizeCategory: null,
    minAgeMonths: 0,
    maxAgeMonths: 60,
    sourceReference: 'Animal Diversity Web – Chelonoidis carbonaria; Brevard Zoo',
  },
  {
    speciesCode: 'tortoise',
    name: 'Adulto',
    sizeCategory: null,
    minAgeMonths: 60,
    maxAgeMonths: null,
    sourceReference: 'Animal Diversity Web – Chelonoidis carbonaria; Brevard Zoo',
  },
];

export interface CareProductSeed {
  speciesCode: string;
  type: CareProductType;
  name: string;
  description: string | null;
  isActive: boolean;
  sourceReference: string;
  notes: string | null;
}

export const careProductSeeds: CareProductSeed[] = [
  {
    speciesCode: 'dog',
    type: 'vaccine',
    name: 'Vacina polivalente canina (V8/V10)',
    description:
      'Protege contra cinomose, parvovirose, adenovírus (hepatite infecciosa), parainfluenza e leptospirose',
    isActive: true,
    sourceReference: 'WSAVA 2024 (Squires et al., JSAP 65(5):277-316); Correio Braziliense (2026)',
    notes: 'V8/V10 juntam as vacinas essenciais com a de leptospirose',
  },
  {
    speciesCode: 'dog',
    type: 'vaccine',
    name: 'Vacina antirrábica canina',
    description: 'Protege contra a raiva',
    isActive: true,
    sourceReference: 'WSAVA 2024; WSAVA América Latina (Day et al. 2020, JSAP 61(6):E1-E35)',
    notes: null,
  },
  {
    speciesCode: 'dog',
    type: 'vaccine',
    name: 'Vacina contra tosse dos canis (intranasal)',
    description: 'Bordetella bronchiseptica e parainfluenza, aplicada pelo nariz',
    isActive: true,
    sourceReference: 'WSAVA América Latina (Day et al. 2020)',
    notes: 'Não essencial',
  },
  {
    speciesCode: 'dog',
    type: 'vaccine',
    name: 'Vacina contra tosse dos canis (injetável/oral)',
    description: 'Bordetella bronchiseptica e parainfluenza, aplicada por injeção ou via oral',
    isActive: true,
    sourceReference: 'WSAVA América Latina (Day et al. 2020)',
    notes: 'Não essencial',
  },
  {
    speciesCode: 'dog',
    type: 'vaccine',
    name: 'Vacina contra leishmaniose canina',
    description: 'Para cães soronegativos em área endêmica',
    isActive: false,
    sourceReference:
      'MAPA (suspensão da Leish-Tec, mai/2023); WSAVA América Latina (Day et al. 2020)',
    notes:
      'Inativa: a única vacina do Brasil está suspensa pelo MAPA desde mai/2023. Sem protocolo cadastrado.',
  },
  {
    speciesCode: 'dog',
    type: 'dewormer',
    name: 'Vermífugo de amplo espectro (cães)',
    description: 'Controle de vermes intestinais',
    isActive: true,
    sourceReference: 'CAPC – parasitas intestinais',
    notes: 'Produto e dose definidos pelo veterinário (bula)',
  },
  {
    speciesCode: 'dog',
    type: 'flea_tick',
    name: 'Antipulgas e carrapaticida (cães)',
    description: 'Controle de pulgas e carrapatos',
    isActive: true,
    sourceReference:
      'TroCCAP 2020 (Dantas-Torres et al., Vet Parasitol 283:109167) e diretriz de ectoparasitas',
    notes: 'Produto e dose definidos pelo veterinário (bula)',
  },
  {
    speciesCode: 'cat',
    type: 'vaccine',
    name: 'Vacina polivalente felina',
    description: 'Protege contra panleucopenia, herpesvírus e calicívírus felinos',
    isActive: true,
    sourceReference:
      'WSAVA 2024 (Squires et al., JSAP 65(5):277-316); WSAVA América Latina (Day et al. 2020, JSAP 61(6):E1-E35)',
    notes: 'Vacinas essenciais para gatos',
  },
  {
    speciesCode: 'cat',
    type: 'vaccine',
    name: 'Vacina antirrábica felina',
    description: 'Protege contra a raiva',
    isActive: true,
    sourceReference: 'WSAVA 2024; WSAVA América Latina (Day et al. 2020)',
    notes: null,
  },
  {
    speciesCode: 'cat',
    type: 'vaccine',
    name: 'Vacina contra leucemia felina (FeLV)',
    description: 'Protege contra o vírus da leucemia felina',
    isActive: true,
    sourceReference: 'WSAVA 2024; WSAVA América Latina (Day et al. 2020)',
    notes: 'Essencial para gatos com menos de 1 ano e com acesso à rua',
  },
  {
    speciesCode: 'cat',
    type: 'dewormer',
    name: 'Vermífugo de amplo espectro (gatos)',
    description: 'Controle de vermes intestinais',
    isActive: true,
    sourceReference: 'ESCCAP – vermes em cães e gatos',
    notes: 'Produto e dose definidos pelo veterinário (bula)',
  },
  {
    speciesCode: 'cat',
    type: 'flea_tick',
    name: 'Antipulgas e carrapaticida (gatos)',
    description: 'Controle de pulgas e carrapatos',
    isActive: true,
    sourceReference:
      'TroCCAP 2020 (Dantas-Torres et al., Vet Parasitol 283:109167) e diretriz de ectoparasitas',
    notes:
      'Produto e dose definidos pelo veterinário (bula). Usar só produto de gato, nunca o de cão.',
  },
  {
    speciesCode: 'ferret',
    type: 'vaccine',
    name: 'Vacina contra cinomose para furões',
    description: 'Protege contra a cinomose',
    isActive: true,
    sourceReference: 'LafeberVet – ficha de furão; MSD Manual Veterinário – furões',
    notes: 'Nunca usar vacina de cães em furões',
  },
  {
    speciesCode: 'ferret',
    type: 'vaccine',
    name: 'Vacina antirrábica para furões',
    description: 'Protege contra a raiva',
    isActive: true,
    sourceReference: 'LafeberVet – ficha de furão; MSD Manual Veterinário – furões',
    notes: null,
  },
];

export interface CareProtocolSeed {
  speciesCode: string;
  productName: string;
  minAgeDays: number;
  maxAgeDays: number | null;
  isCore: boolean;
  seriesDoses: number | null;
  seriesIntervalDays: number | null;
  boosterIntervalDays: number | null;
  sourceReference: string;
  notes: string | null;
}

export const careProtocolSeeds: CareProtocolSeed[] = [
  {
    speciesCode: 'dog',
    productName: 'Vacina polivalente canina (V8/V10)',
    minAgeDays: 56,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 3,
    seriesIntervalDays: 28,
    boosterIntervalDays: 365,
    sourceReference: 'WSAVA 2024; WSAVA América Latina (Day et al. 2020)',
    notes:
      'Início entre 6 e 8 semanas; doses a cada 2–4 semanas até 16 semanas ou mais. Reforço entre 26 e 52 semanas. Reforço anual porque a leptospirose exige e a maioria das bulas na América Latina licencia por 1 ano.',
  },
  {
    speciesCode: 'dog',
    productName: 'Vacina antirrábica canina',
    minAgeDays: 84,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 1,
    seriesIntervalDays: null,
    boosterIntervalDays: 365,
    sourceReference: 'WSAVA América Latina (Day et al. 2020)',
    notes: 'Revacinação anual exigida por lei na América Latina',
  },
  {
    speciesCode: 'dog',
    productName: 'Vacina contra tosse dos canis (injetável/oral)',
    minAgeDays: 56,
    maxAgeDays: null,
    isCore: false,
    seriesDoses: 2,
    seriesIntervalDays: 28,
    boosterIntervalDays: 365,
    sourceReference: 'WSAVA América Latina (Day et al. 2020)',
    notes:
      'Não essenciais: 2 doses com 2–4 semanas de intervalo a partir de 8 semanas, depois anual',
  },
  {
    speciesCode: 'dog',
    productName: 'Vermífugo de amplo espectro (cães)',
    minAgeDays: 14,
    maxAgeDays: 60,
    isCore: true,
    seriesDoses: 4,
    seriesIntervalDays: 14,
    boosterIntervalDays: null,
    sourceReference: 'CAPC – parasitas intestinais',
    notes: 'A cada 2 semanas até 2 meses',
  },
  {
    speciesCode: 'dog',
    productName: 'Vermífugo de amplo espectro (cães)',
    minAgeDays: 60,
    maxAgeDays: 180,
    isCore: true,
    seriesDoses: null,
    seriesIntervalDays: null,
    boosterIntervalDays: 30,
    sourceReference: 'CAPC – parasitas intestinais',
    notes: 'Mensal até 6 meses',
  },
  {
    speciesCode: 'dog',
    productName: 'Vermífugo de amplo espectro (cães)',
    minAgeDays: 180,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: null,
    seriesIntervalDays: null,
    boosterIntervalDays: 90,
    sourceReference: 'CAPC – parasitas intestinais',
    notes: 'Trimestral a partir de 6 meses',
  },
  {
    speciesCode: 'cat',
    productName: 'Vacina polivalente felina',
    minAgeDays: 56,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 3,
    seriesIntervalDays: 28,
    boosterIntervalDays: 365,
    sourceReference: 'WSAVA 2024; WSAVA América Latina (Day et al. 2020)',
    notes:
      'Início entre 6 e 8 semanas; doses a cada 2–4 semanas até 16 semanas ou mais. Reforço entre 26 e 52 semanas. A maioria das bulas na América Latina licencia por 1 ano.',
  },
  {
    speciesCode: 'cat',
    productName: 'Vacina antirrábica felina',
    minAgeDays: 84,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 1,
    seriesIntervalDays: null,
    boosterIntervalDays: 365,
    sourceReference: 'WSAVA América Latina (Day et al. 2020)',
    notes: 'Revacinação anual exigida por lei na América Latina',
  },
  {
    speciesCode: 'cat',
    productName: 'Vacina contra leucemia felina (FeLV)',
    minAgeDays: 56,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 2,
    seriesIntervalDays: 28,
    boosterIntervalDays: 365,
    sourceReference: 'WSAVA 2024; WSAVA América Latina (Day et al. 2020)',
    notes:
      '2 doses com 2–4 semanas de intervalo a partir de 8 semanas. Reforço aos 12 meses, depois a cada 2–3 anos conforme o risco.',
  },
  {
    speciesCode: 'cat',
    productName: 'Vermífugo de amplo espectro (gatos)',
    minAgeDays: 21,
    maxAgeDays: 56,
    isCore: true,
    seriesDoses: 3,
    seriesIntervalDays: 14,
    boosterIntervalDays: null,
    sourceReference: 'ESCCAP – vermes em cães e gatos',
    notes: 'A partir de 3 semanas, a cada 2 semanas até o desmame',
  },
  {
    speciesCode: 'cat',
    productName: 'Vermífugo de amplo espectro (gatos)',
    minAgeDays: 56,
    maxAgeDays: 180,
    isCore: true,
    seriesDoses: null,
    seriesIntervalDays: null,
    boosterIntervalDays: 30,
    sourceReference: 'ESCCAP – vermes em cães e gatos',
    notes: 'Mensal até 6 meses',
  },
  {
    speciesCode: 'ferret',
    productName: 'Vacina contra cinomose para furões',
    minAgeDays: 56,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 3,
    seriesIntervalDays: 21,
    boosterIntervalDays: 365,
    sourceReference: 'MSD Manual Veterinário – furões; Manual Petz – furões',
    notes:
      'Doses por volta de 8, 11 e 14 semanas. Reforço a cada 1–3 anos conforme a vacina; anual a critério do veterinário.',
  },
  {
    speciesCode: 'ferret',
    productName: 'Vacina antirrábica para furões',
    minAgeDays: 90,
    maxAgeDays: null,
    isCore: true,
    seriesDoses: 1,
    seriesIntervalDays: null,
    boosterIntervalDays: 365,
    sourceReference: 'MSD Manual Veterinário – furões; Manual Petz – furões',
    notes:
      'A partir de 3 meses. Reforço a cada 1–3 anos conforme a vacina; anual a critério do veterinário.',
  },
];

export interface FoodTypeSeed {
  speciesCode: string;
  lifeStageName: string | null;
  sizeCategory: SizeCategory | null;
  specialNeed: string | null;
  name: string;
  description: string | null;
  feedingNotes: string | null;
  sourceReference: string;
}

export const foodTypeSeeds: FoodTypeSeed[] = [
  {
    speciesCode: 'dog',
    lifeStageName: 'Filhote',
    sizeCategory: 'small',
    specialNeed: null,
    name: 'Ração para filhotes',
    description: 'Ração completa de crescimento',
    feedingNotes: 'Trocar pela de adulto ao fim do crescimento (8–12 meses)',
    sourceReference: 'MSD Veterinary Manual – crescimento de cães',
  },
  {
    speciesCode: 'dog',
    lifeStageName: 'Filhote',
    sizeCategory: 'medium',
    specialNeed: null,
    name: 'Ração para filhotes',
    description: 'Ração completa de crescimento',
    feedingNotes: 'Trocar pela de adulto ao fim do crescimento (8–12 meses)',
    sourceReference: 'MSD Veterinary Manual – crescimento de cães',
  },
  {
    speciesCode: 'dog',
    lifeStageName: 'Filhote',
    sizeCategory: 'large',
    specialNeed: null,
    name: 'Ração para filhotes de porte grande',
    description: 'Ração de crescimento própria para porte grande',
    feedingNotes: 'Manter até cerca de 18 meses',
    sourceReference: 'VCA/CAVN – filhotes de porte grande e gigante',
  },
  {
    speciesCode: 'dog',
    lifeStageName: 'Filhote',
    sizeCategory: 'giant',
    specialNeed: null,
    name: 'Ração para filhotes de porte gigante',
    description: 'Ração de crescimento própria para porte gigante',
    feedingNotes: 'Manter até cerca de 24 meses',
    sourceReference: 'VCA/CAVN – filhotes de porte grande e gigante',
  },
  {
    speciesCode: 'dog',
    lifeStageName: 'Adulto',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração para cães adultos',
    description: 'Ração completa de manutenção',
    feedingNotes: 'Começar após o fim do crescimento',
    sourceReference: 'MSD Veterinary Manual – crescimento de cães',
  },
  {
    speciesCode: 'cat',
    lifeStageName: 'Filhote',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração para filhotes de gato',
    description: 'Ração completa de crescimento',
    feedingNotes: 'Até 1 ano',
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'cat',
    lifeStageName: 'Adulto jovem',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração para gatos adultos',
    description: 'Ração completa de manutenção',
    feedingNotes: null,
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'cat',
    lifeStageName: 'Adulto maduro',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração para gatos adultos',
    description: 'Ração completa de manutenção',
    feedingNotes: null,
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'cat',
    lifeStageName: 'Idoso',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração para gatos idosos',
    description: 'Ração para a fase sênior',
    feedingNotes: 'Acima de 10 anos',
    sourceReference: 'AAHA/AAFP 2021 Feline Life Stage Guidelines',
  },
  {
    speciesCode: 'rabbit',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Feno de gramíneas',
    description: 'Base da dieta: 85–90% do que o coelho come',
    feedingNotes: 'À vontade',
    sourceReference: 'MSD Manual Veterinário – coelhos; LafeberVet – ficha de coelho',
  },
  {
    speciesCode: 'rabbit',
    lifeStageName: 'Filhote',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração peletizada à base de alfafa',
    description: 'Mais proteína para a fase de crescimento',
    feedingNotes: 'Para menores de 5 meses',
    sourceReference: 'LafeberVet – ficha de coelho',
  },
  {
    speciesCode: 'rabbit',
    lifeStageName: 'Adulto',
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração peletizada rica em fibra',
    description: 'Complemento do feno no adulto',
    feedingNotes: null,
    sourceReference: 'LafeberVet – ficha de coelho',
  },
  {
    speciesCode: 'guinea_pig',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Feno de gramíneas',
    description: 'Base da dieta',
    feedingNotes: 'À vontade',
    sourceReference: 'LafeberVet – ficha de porquinho-da-índia',
  },
  {
    speciesCode: 'guinea_pig',
    lifeStageName: 'Filhote',
    sizeCategory: null,
    specialNeed: null,
    name: 'Feno de alfafa',
    description: 'Feno mais rico, só para jovens',
    feedingNotes: 'Não oferecer a adultos',
    sourceReference: 'LafeberVet – ficha de porquinho-da-índia',
  },
  {
    speciesCode: 'guinea_pig',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: 'Vitamina C',
    name: 'Ração peletizada para porquinho-da-índia',
    description: 'Ração própria da espécie',
    feedingNotes: 'Precisa de vitamina C na dieta em todas as idades',
    sourceReference: 'LafeberVet – ficha de porquinho-da-índia',
  },
  {
    speciesCode: 'hamster',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração comercial para roedores',
    description: 'Pellet ou bloco completo',
    feedingNotes: 'Dieta só de sementes traz risco de deficiência de vitamina E',
    sourceReference: 'LafeberVet – ficha de hamster',
  },
  {
    speciesCode: 'chinchilla',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Feno de gramíneas',
    description: 'Base da dieta',
    feedingNotes: 'Evitar nozes, sementes e frutas',
    sourceReference: 'LafeberVet – ficha de chinchila',
  },
  {
    speciesCode: 'chinchilla',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração peletizada para chinchila',
    description: 'Complemento opcional do feno',
    feedingNotes: null,
    sourceReference: 'LafeberVet – ficha de chinchila',
  },
  {
    speciesCode: 'gerbil',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração peletizada para roedores',
    description: 'Espécie onívora',
    feedingNotes: 'Mais pequenas quantidades de vegetais',
    sourceReference: 'LafeberVet – ficha de gerbil',
  },
  {
    speciesCode: 'rat',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Bloco para roedores',
    description: 'Pelo menos 16% de proteína',
    feedingNotes: 'Evitar dietas de sementes',
    sourceReference: 'LafeberVet – ficha de rato',
  },
  {
    speciesCode: 'ferret',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração para furões',
    description: '30–35% de proteína',
    feedingNotes: null,
    sourceReference: 'LafeberVet – ficha de furão',
  },
  {
    speciesCode: 'cockatiel',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração extrusada/peletizada para psitacídeos',
    description: '75–80% da dieta',
    feedingNotes: 'Dieta só de sementes é deficiente',
    sourceReference: 'VCA – dieta de aves; LafeberVet – ficha de calopsita',
  },
  {
    speciesCode: 'budgerigar',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração extrusada/peletizada para psitacídeos',
    description: '60–80% da dieta',
    feedingNotes: null,
    sourceReference: 'VCA – dieta de aves',
  },
  {
    speciesCode: 'lovebird',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Ração extrusada/peletizada para psitacídeos',
    description: '75–80% da dieta',
    feedingNotes: null,
    sourceReference: 'VCA – dieta de aves',
  },
  {
    speciesCode: 'canary',
    lifeStageName: null,
    sizeCategory: null,
    specialNeed: null,
    name: 'Mistura de sementes para canários',
    description: 'Espécie granívora',
    feedingNotes: 'Complementar com verduras, farinhada e osso de siba',
    sourceReference: 'LafeberVet – ficha de canário',
  },
];

// Fica aqui (e não na migration) porque o TypeORM trata toda exportação de uma migration como classe
export const dogAdultSizeCategories = ['small', 'medium', 'large', 'giant'] as const;

export const requireDogAdultSizeStages = <
  T extends { sizeCategory: (typeof dogAdultSizeCategories)[number] | null },
>(
  stages: T[],
): T[] => {
  const foundSizes = new Set(stages.map(({ sizeCategory }) => sizeCategory));
  if (
    stages.length !== dogAdultSizeCategories.length ||
    dogAdultSizeCategories.some((size) => !foundSizes.has(size))
  ) {
    throw new Error('The generic adult dog food entry requires all four adult size stages');
  }
  return stages;
};
