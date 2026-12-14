import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CareProduct } from '../../database/entities/care-product.entity';
import { CareProductsService } from './care-products.service';

@Module({
  imports: [TypeOrmModule.forFeature([CareProduct])],
  providers: [CareProductsService],
  exports: [CareProductsService],
})
export class CareProductsModule {}
