import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  // GET /api : só para conferir se a API está no ar
  @Get()
  getStatus(): string {
    return 'API do PetCare no ar!';
  }
}
