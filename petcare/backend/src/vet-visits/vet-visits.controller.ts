import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CreateVetVisitDto } from './dto/create-vet-visit.dto';
import { MAX_PRESCRIPTION_BYTES } from './prescription.rules';
import { VetVisitsService } from './vet-visits.service';

@ApiTags('vet-visits')
@ApiBearerAuth()
@Controller()
export class VetVisitsController {
  constructor(private readonly vetVisitsService: VetVisitsService) {}

  @Post('pets/:petId/vet-visits')
  @Roles('admin')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Registra a consulta e anexa a receita em PDF (WF-13 Consulta)' })
  // Arquivo fica só em memória; o multer recusa acima de 2 MB (+1 byte para detectar o excesso)
  @UseInterceptors(
    FileInterceptor('prescription', { limits: { fileSize: MAX_PRESCRIPTION_BYTES + 1, files: 1 } }),
  )
  create(
    @CurrentUser() user: AuthUser,
    @Param('petId', ParseIntPipe) petId: number,
    @Body() dto: CreateVetVisitDto,
    @UploadedFile() prescription?: Express.Multer.File,
  ) {
    return this.vetVisitsService.create(user, petId, dto, prescription?.buffer);
  }

  @Get('vet-visits/:visitId/report')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'PDF do atendimento, gerado na hora' })
  async report(
    @CurrentUser() user: AuthUser,
    @Param('visitId', ParseIntPipe) visitId: number,
  ): Promise<StreamableFile> {
    const file = await this.vetVisitsService.buildReport(user, visitId);
    return new StreamableFile(file.content, {
      type: 'application/pdf',
      disposition: `attachment; filename="${file.fileName}"`,
      length: file.content.length,
    });
  }

  @Get('vet-visits/:visitId/attachments/:attachmentId')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Baixa a receita anexada (admin da clínica ou tutor dono do pet)' })
  async download(
    @CurrentUser() user: AuthUser,
    @Param('visitId', ParseIntPipe) visitId: number,
    @Param('attachmentId', ParseIntPipe) attachmentId: number,
  ): Promise<StreamableFile> {
    const file = await this.vetVisitsService.findAttachment(user, visitId, attachmentId);
    return new StreamableFile(file.content, {
      type: 'application/pdf',
      disposition: `attachment; filename="${file.fileName}"`,
      length: file.sizeBytes,
    });
  }
}
