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

// Etiqueta y color de Tag por estado de verificación (único mapa compartido)
export const VERIFICATION_STATUS: Record<
  'pendiente' | 'en_revision' | 'rechazado' | 'verificado',
  { label: string; color: string }
> = {
  pendiente: { label: 'Sin enviar', color: 'default' },
  en_revision: { label: 'En revisión', color: 'gold' },
  rechazado: { label: 'Rechazado', color: 'error' },
  verificado: { label: 'Verificado', color: 'success' },
};

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  identificacion: 'Identificación oficial',
  comprobante_domicilio: 'Comprobante de domicilio',
  certificacion: 'Certificación',
  otro: 'Otro',
};
