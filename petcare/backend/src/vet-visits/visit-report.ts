import PDFDocument from 'pdfkit';

export interface VisitReportData {
  clinic: {
    name: string;
    cnpj: string | null;
    phone: string | null;
    addressLine: string | null;
    city: string | null;
    state: string | null;
  };
  veterinarian: { name: string; crmv: string | null; crmvState: string | null } | null;
  signature: Buffer | null;
  tutorName: string;
  pet: { name: string; species: string; breed: string | null; birthDate: string };
  visit: {
    visitedOn: string;
    reason: string | null;
    notes: string | null;
    veterinarianName: string;
  };
  hasPrescription: boolean;
}

const formatDate = (date: string): string => date.split('-').reverse().join('/');

// PDF do atendimento (D-015), gerado sob demanda. Só texto descritivo do veterinário:
// o sistema não calcula nem sugere dose, e a receita segue como arquivo à parte.
export const buildVisitReportPdf = (data: VisitReportData): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: 'Atendimento' } });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const label = (text: string, value: string) => {
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#5f5876').text(text.toUpperCase());
      doc.font('Helvetica').fontSize(12).fillColor('#1f1636').text(value).moveDown(0.6);
    };

    doc.font('Helvetica-Bold').fontSize(18).fillColor('#2e1065').text(data.clinic.name);
    const contact = [
      data.clinic.cnpj ? `CNPJ ${data.clinic.cnpj}` : null,
      data.clinic.phone,
      [data.clinic.addressLine, data.clinic.city, data.clinic.state].filter(Boolean).join(', '),
    ].filter(Boolean);
    doc.font('Helvetica').fontSize(10).fillColor('#5f5876').text(contact.join('  •  '));
    doc
      .moveDown(1)
      .moveTo(50, doc.y)
      .lineTo(545, doc.y)
      .strokeColor('#facc15')
      .lineWidth(3)
      .stroke();
    doc.moveDown(1);

    doc.font('Helvetica-Bold').fontSize(15).fillColor('#2e1065').text('Relatório de atendimento');
    doc.moveDown(0.8);

    label('Data do atendimento', formatDate(data.visit.visitedOn));
    label(
      'Pet',
      `${data.pet.name} (${[data.pet.species, data.pet.breed].filter(Boolean).join(', ')}), nascido em ${formatDate(data.pet.birthDate)}`,
    );
    label('Tutor', data.tutorName);
    label('Atendido por', data.visit.veterinarianName);
    if (data.visit.reason) {
      label('Motivo', data.visit.reason);
    }
    label('O que foi feito no atendimento', data.visit.notes ?? 'Sem descrição.');
    if (data.hasPrescription) {
      label('Receita', 'Anexada ao histórico do pet (arquivo PDF do veterinário).');
    }

    if (data.signature) {
      doc.moveDown(1.5);
      try {
        doc.image(data.signature, { fit: [160, 70] });
      } catch {
        // Imagem inválida: o relatório sai sem a assinatura
      }
    }
    if (data.veterinarian) {
      doc.moveDown(0.3).font('Helvetica').fontSize(11).fillColor('#1f1636');
      doc.text(data.veterinarian.name);
      if (data.veterinarian.crmv) {
        doc
          .fontSize(10)
          .fillColor('#5f5876')
          .text(
            `CRMV ${data.veterinarian.crmv}${data.veterinarian.crmvState ? `/${data.veterinarian.crmvState}` : ''}`,
          );
      }
    }

    doc.moveDown(2).font('Helvetica-Oblique').fontSize(9).fillColor('#5f5876');
    doc.text(
      'Documento informativo gerado pelo PetCare. Não substitui a avaliação do médico-veterinário.',
    );
    doc.end();
  });
