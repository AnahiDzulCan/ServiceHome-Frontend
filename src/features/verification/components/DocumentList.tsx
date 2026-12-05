import type { ReactNode } from 'react';
import { FileImageOutlined, FilePdfOutlined } from '@ant-design/icons';
import { formatDateTime } from '../../../utils/format';
import { DOCUMENT_TYPE_LABEL } from '../constants';
import type { DocumentType, TechnicianDocument } from '../types';
import '../../../styles/components/document-list.css';

interface Props {
  documents: TechnicianDocument[];
  // Contenido a la derecha de cada documento (etiqueta "Nuevo", botón "Ver"…)
  renderExtra?: (doc: TechnicianDocument) => ReactNode;
}

export default function DocumentList({ documents, renderExtra }: Props) {
  return (
    <ul className="document-list">
      {documents.map((d) => (
        <li key={d.id} className="document-item">
          <span className="document-item-icon">
            {d.storage_path.endsWith('.pdf') ? <FilePdfOutlined /> : <FileImageOutlined />}
          </span>
          <div className="document-item-info">
            <span className="document-item-name">{d.nombre_archivo}</span>
            <span className="document-item-meta">
              {DOCUMENT_TYPE_LABEL[d.tipo as DocumentType] ?? d.tipo} · {formatDateTime(d.created_at)}
            </span>
          </div>
          {renderExtra && <div className="document-item-extra">{renderExtra(d)}</div>}
        </li>
      ))}
    </ul>
  );
}
