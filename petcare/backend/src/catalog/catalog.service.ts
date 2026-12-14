import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isDuplicateEntry } from '../common/database/is-duplicate-entry';
import { Breed } from '../database/entities/breed.entity';
import { CareProduct } from '../database/entities/care-product.entity';
import { Species } from '../database/entities/species.entity';
import { CreateBreedDto, CreateCareProductDto, ProductType } from './dto/catalog.dto';

// Catálogo exclusivo da clínica (species é global). Sem fallback para outra clínica.
@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Species) private readonly species: Repository<Species>,
    @InjectRepository(Breed) private readonly breeds: Repository<Breed>,
    @InjectRepository(CareProduct) private readonly products: Repository<CareProduct>,
  ) {}

  listSpecies(): Promise<Species[]> {
    return this.species.find({ order: { id: 'ASC' } });
  }

  listBreeds(clinicId: number, speciesId?: number): Promise<Breed[]> {
    return this.breeds.find({
      where: { clinicId, ...(speciesId ? { speciesId } : {}) },
      order: { name: 'ASC' },
    });
  }

  async createBreed(clinicId: number, dto: CreateBreedDto): Promise<Breed> {
    const species = await this.findSpecies(dto.speciesId);
    // Porte só existe para cães (D-011)
    const sizeCategory = species.code === 'dog' ? (dto.sizeCategory ?? null) : null;
    return this.breeds.save(
      this.breeds.create({ clinicId, speciesId: species.id, name: dto.name.trim(), sizeCategory }),
    );
  }

  listProducts(clinicId: number, type?: ProductType): Promise<CareProduct[]> {
    return this.products.find({
      where: { clinicId, isActive: true, ...(type ? { type } : {}) },
      order: { type: 'ASC', name: 'ASC' },
    });
  }

  async createProduct(clinicId: number, dto: CreateCareProductDto): Promise<CareProduct> {
    try {
      return await this.products.save(
        this.products.create({ ...dto, clinicId, name: dto.name.trim(), isActive: true }),
      );
    } catch (error) {
      if (isDuplicateEntry(error)) {
        throw new ConflictException('Já existe um produto com este nome e tipo.');
      }
      throw error;
    }
  }

  // Produto em uso nunca é removido, só desativado
  async deactivateProduct(clinicId: number, productId: number): Promise<void> {
    const result = await this.products.update({ id: productId, clinicId }, { isActive: false });
    if (!result.affected) {
      throw new NotFoundException();
    }
  }

  async findSpecies(speciesId: number): Promise<Species> {
    const species = await this.species.findOneBy({ id: speciesId });
    if (!species) {
      throw new BadRequestException('Espécie inválida.');
    }
    return species;
  }
}
