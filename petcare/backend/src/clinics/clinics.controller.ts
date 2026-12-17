import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Put,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../common/auth/auth-user';
import { CurrentUser, Public, Roles } from '../common/auth/auth.decorators';
import { ClinicsService } from './clinics.service';
import { UpdateClinicProfileDto } from './dto/update-clinic-profile.dto';
import { MAX_SIGNATURE_BYTES } from './signature.rules';

@ApiTags('clinics')
@Controller()
export class ClinicsController {
  constructor(private readonly clinicsService: ClinicsService) {}

  // Usada pela tela de login /:clinicSlug/login para mostrar o nome da clínica
  @Public()
  @Get('public/clinics/:slug')
  @Header('Cache-Control', 'public, max-age=300')
  @ApiOperation({ summary: 'Dados públicos da clínica (nome e logo)' })
  async findPublic(
    @Param('slug') slug: string,
    @Res({ passthrough: true }) response?: Response,
  ) {
    const clinic = await this.clinicsService.findPublicBySlug(slug);
    const etag = `"${createHash('sha256').update(JSON.stringify(clinic)).digest('base64url')}"`;
    response?.setHeader('ETag', etag);
    return clinic;
  }

  @Get('clinic/profile')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Perfil da clínica e do veterinário responsável (WF-02)' })
  getProfile(@CurrentUser() user: AuthUser) {
    return this.clinicsService.getProfile(user);
  }

  @Patch('clinic/profile')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualiza o perfil da clínica e do veterinário responsável' })
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateClinicProfileDto) {
    return this.clinicsService.updateProfile(user, dto);
  }

  @Put('clinic/signature')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Envia a assinatura ou carimbo do veterinário (PNG, até 512 KB)' })
  @UseInterceptors(
    FileInterceptor('signature', { limits: { fileSize: MAX_SIGNATURE_BYTES + 1, files: 1 } }),
  )
  saveSignature(@CurrentUser() user: AuthUser, @UploadedFile() file?: Express.Multer.File) {
    return this.clinicsService.saveSignature(user, file?.buffer);
  }

  @Get('clinic/signature')
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Imagem da assinatura do veterinário responsável' })
  async getSignature(@CurrentUser() user: AuthUser): Promise<StreamableFile> {
    return new StreamableFile(await this.clinicsService.getSignature(user), {
      type: 'image/png',
    });
  }
}
