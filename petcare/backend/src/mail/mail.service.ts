import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  // Anexo em PDF (ex.: receita), enviado sem leitura do conteúdo
  attachment?: { fileName: string; content: Buffer };
}

// Envio via API do Resend (D-016). Sem domínio próprio, o Resend só entrega no e-mail da
// conta do projeto. Usa fetch: não precisa de dependência extra.
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  get isConfigured(): boolean {
    return !!this.config.get<string>('RESEND_API_KEY');
  }

  // Devolve true se o Resend aceitou. Nunca loga chave, destinatário nem conteúdo.
  async send(message: MailMessage): Promise<boolean> {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    if (!apiKey) {
      return false;
    }
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: this.config.get<string>('MAIL_FROM') ?? 'PetCare <onboarding@resend.dev>',
          to: [message.to],
          subject: message.subject,
          text: message.text,
          attachments: message.attachment
            ? [
                {
                  filename: message.attachment.fileName,
                  content: message.attachment.content.toString('base64'),
                },
              ]
            : undefined,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        this.logger.warn(`Resend recusou o envio (HTTP ${response.status}).`);
      }
      return response.ok;
    } catch {
      this.logger.warn('Não foi possível falar com o Resend.');
      return false;
    }
  }
}
