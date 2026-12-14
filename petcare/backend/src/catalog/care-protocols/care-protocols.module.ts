import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CareProtocol } from '../../database/entities/care-protocol.entity';
import { CareProtocolsService } from './care-protocols.service';

@Module({
  imports: [TypeOrmModule.forFeature([CareProtocol])],
  providers: [CareProtocolsService],
  exports: [CareProtocolsService],
})
export class CareProtocolsModule {}
