import type { DocumentType } from './types';

// Deben coincidir con la base: bucket `documentos-tecnicos` (5 MB, PDF/JPG/PNG/WEBP),
// check de technician_documents.tipo y el trigger que limita a 20 documentos.
export const DOCUMENTS_BUCKET = 'documentos-tecnicos';
export const MAX_FILE_MB = 5;
export const MAX_DOCUMENTS = 20;

// mime → extensión con la que se guarda el archivo
export const ALLOWED_MIME_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const ACCEPT_ATTR = '.pdf,.jpg,.jpeg,.png,.webp';

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  identificacion: 'Identificación oficial',
  comprobante_domicilio: 'Comprobante de domicilio',
  certificacion: 'Certificación',
  otro: 'Otro',
};
