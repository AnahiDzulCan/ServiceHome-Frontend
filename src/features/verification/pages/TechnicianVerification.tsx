import { useState } from 'react';
import { Alert, Button, Empty, Select, Skeleton, Tag, Upload, message } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  SendOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks';
import { formatDateTime } from '../../../utils/format';
import { requestVerification, uploadDocument } from '../api';
import {
  ACCEPT_ATTR,
  ALLOWED_MIME_TYPES,
  DOCUMENT_TYPE_LABEL,
  MAX_DOCUMENTS,
  MAX_FILE_MB,
} from '../constants';
import { useMyDocuments } from '../hooks';
import type { DocumentType } from '../types';
import '../../../styles/pages/technician-verification.css';

const typeOptions = (Object.keys(DOCUMENT_TYPE_LABEL) as DocumentType[]).map((value) => ({
  value,
  label: DOCUMENT_TYPE_LABEL[value],
}));

// /tecnico/verificacion: estados según CLAUDE.md (Verificación de técnicos)
export default function TechnicianVerification() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const technicianId = user!.profile.id;
  const tech = user!.technician!;
  const { documents, loading, reload } = useMyDocuments(technicianId);

  const [docType, setDocType] = useState<DocumentType>();
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);

  const inReview = tech.verificacion === 'pendiente' && tech.verificacion_solicitada_at !== null;
  const rejected = tech.verificacion === 'rechazado';
  const verified = tech.verificacion === 'verificado';
  const canUpload = !inReview && !verified;

  // Tras un rechazo, la base exige documentos posteriores a rechazado_at
  const isNew = (createdAt: string) =>
    !tech.rechazado_at || new Date(createdAt) > new Date(tech.rechazado_at);
  const canSend = canUpload && documents.some((d) => isNew(d.created_at));

  const handleFile = async (file: File) => {
    if (!docType) return message.warning('Primero elige el tipo de documento');
    if (!ALLOWED_MIME_TYPES[file.type]) return message.error('Solo se aceptan PDF, JPG, PNG o WEBP');
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      return message.error(`El archivo pesa más de ${MAX_FILE_MB} MB`);
    }
    // Se revisa antes de subir para no dejar archivos huérfanos en Storage
    if (documents.length >= MAX_DOCUMENTS) {
      return message.error(`Alcanzaste el máximo de ${MAX_DOCUMENTS} documentos. Contacta al administrador`);
    }

    setUploading(true);
    const error = await uploadDocument(technicianId, file, docType);
    setUploading(false);
    if (error) return message.error(error);

    message.success('Documento subido');
    setDocType(undefined);
    await reload();
  };

  const handleSend = async () => {
    setSending(true);
    const error = await requestVerification();
    if (error) {
      setSending(false);
      return message.error(error);
    }
    await refresh(); // actualiza el estado a "En revisión"
    setSending(false);
    message.success('Enviamos tu documentación a revisión');
  };

  return (
    <div className="technician-verification">
      <header>
        <h1 className="technician-verification-title">Verificación</h1>
        <p className="technician-verification-subtitle">
          Para recibir solicitudes, un administrador debe revisar tus documentos.
        </p>
      </header>

      {verified && (
        <Alert
          type="success"
          showIcon
          icon={<CheckCircleOutlined />}
          title="Tu perfil está verificado"
          description="Ya puedes recibir solicitudes de servicio."
          action={
            <Button type="primary" onClick={() => navigate('/tecnico/inicio')}>
              Ir al inicio
            </Button>
          }
        />
      )}
      {inReview && (
        <Alert
          type="info"
          showIcon
          icon={<ClockCircleOutlined />}
          title="En revisión"
          description={`Enviaste tu documentación el ${formatDateTime(tech.verificacion_solicitada_at!)}. Te avisaremos cuando el administrador la revise.`}
        />
      )}
      {rejected && (
        <Alert
          type="error"
          showIcon
          title="Tu verificación fue rechazada"
          description={
            <>
              <strong>Motivo:</strong> {tech.motivo_rechazo}
              <br />
              Sube documentos nuevos y vuelve a enviar a revisión.
            </>
          }
        />
      )}
      {!verified && !inReview && !rejected && (
        <Alert
          type="info"
          showIcon
          title="Sube tus documentos y envía a revisión"
          description="Incluye al menos tu identificación oficial. El administrador también te asignará tus especialidades y zonas de servicio."
        />
      )}

      {canUpload && (
        <section className="technician-verification-card">
          <h2 className="section-title">Subir documento</h2>
          <div className="technician-verification-upload">
            <Select<DocumentType>
              size="large"
              placeholder="Tipo de documento"
              options={typeOptions}
              value={docType}
              onChange={setDocType}
            />
            <Upload
              accept={ACCEPT_ATTR}
              showUploadList={false}
              disabled={!docType || uploading}
              beforeUpload={(file) => {
                void handleFile(file);
                return false; // la subida la hacemos nosotros
              }}
            >
              <Button size="large" icon={<UploadOutlined />} loading={uploading} disabled={!docType}>
                Elegir archivo
              </Button>
            </Upload>
          </div>
          <p className="technician-verification-hint">
            PDF, JPG, PNG o WEBP · máximo {MAX_FILE_MB} MB · hasta {MAX_DOCUMENTS} documentos
          </p>
        </section>
      )}

      <section className="technician-verification-card">
        <h2 className="section-title">Documentos enviados</h2>
        {loading ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : documents.length === 0 ? (
          <Empty description="Aún no has subido documentos" />
        ) : (
          <ul className="document-list">
            {documents.map((d) => (
              <li key={d.id} className="document-item">
                <span className="document-item-icon">
                  {d.nombre_archivo.toLowerCase().endsWith('.pdf') ? (
                    <FilePdfOutlined />
                  ) : (
                    <FileImageOutlined />
                  )}
                </span>
                <div className="document-item-info">
                  <span className="document-item-name">{d.nombre_archivo}</span>
                  <span className="document-item-meta">
                    {DOCUMENT_TYPE_LABEL[d.tipo as DocumentType] ?? d.tipo} ·{' '}
                    {formatDateTime(d.created_at)}
                  </span>
                </div>
                {rejected && isNew(d.created_at) && <Tag color="blue">Nuevo</Tag>}
              </li>
            ))}
          </ul>
        )}
        <p className="technician-verification-hint">
          Los documentos no se pueden borrar: quedan como historial para el administrador.
        </p>
      </section>

      {canUpload && (
        <Button
          type="primary"
          size="large"
          block
          icon={<SendOutlined />}
          loading={sending}
          disabled={!canSend}
          onClick={handleSend}
        >
          Enviar a revisión
        </Button>
      )}
    </div>
  );
}
