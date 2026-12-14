import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CatalogService } from './catalog.service';
import {
  CreateBreedDto,
  CreateCareProductDto,
  PRODUCT_TYPES,
  ProductType,
} from './dto/catalog.dto';

// Sem telas no MVP: o admin mantém o catálogo pelo Swagger.
// As telas internas (wizard de pet e registro de cuidado) só leem.
@ApiTags('catalog')
@ApiBearerAuth()
@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('species')
  @ApiOperation({ summary: 'Espécies atendidas (globais)' })
  listSpecies() {
    return this.catalogService.listSpecies();
  }

  @Get('breeds')
  @Roles('admin')
  @ApiQuery({ name: 'speciesId', required: false })
  @ApiOperation({ summary: 'Raças da clínica' })
  listBreeds(@CurrentUser() user: AuthUser, @Query('speciesId') speciesId?: string) {
    return this.catalogService.listBreeds(
      requireClinicId(user),
      speciesId ? Number(speciesId) : undefined,
    );
  }

  @Post('breeds')
  @Roles('admin')
  @ApiOperation({ summary: 'Cadastra uma raça no catálogo da clínica' })
  createBreed(@CurrentUser() user: AuthUser, @Body() dto: CreateBreedDto) {
    return this.catalogService.createBreed(requireClinicId(user), dto);
  }

  @Get('care-products')
  @Roles('admin')
  @ApiQuery({ name: 'type', required: false, enum: PRODUCT_TYPES })
  @ApiOperation({ summary: 'Produtos ativos da clínica (vacinas, vermífugos...)' })
  listProducts(@CurrentUser() user: AuthUser, @Query('type') type?: ProductType) {
    const validType = type && PRODUCT_TYPES.includes(type) ? type : undefined;
    return this.catalogService.listProducts(requireClinicId(user), validType);
  }

  @Post('care-products')
  @Roles('admin')
  @ApiOperation({ summary: 'Cadastra um produto no catálogo da clínica' })
  createProduct(@CurrentUser() user: AuthUser, @Body() dto: CreateCareProductDto) {
    return this.catalogService.createProduct(requireClinicId(user), dto);
  }

  @Delete('care-products/:id')
  @HttpCode(204)
  @Roles('admin')
  @ApiOperation({ summary: 'Desativa um produto (nunca exclui)' })
  deactivateProduct(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.catalogService.deactivateProduct(requireClinicId(user), id);
  }
}
