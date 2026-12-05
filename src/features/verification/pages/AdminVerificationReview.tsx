import { useState } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Result,
  Skeleton,
  Tag,
  TreeSelect,
  message,
} from 'antd';
import { ArrowLeftOutlined, CheckOutlined, CloseOutlined, EyeOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useCategories, useZones } from '../../catalog/hooks';
import { formatDateTime, fullName } from '../../../utils/format';
import { getDocumentUrl, saveAssignments, setVerification } from '../api';
import DocumentList from '../components/DocumentList';
import { VERIFICATION_STATUS } from '../constants';
import { useTechnicianReview } from '../hooks';
import '../../../styles/components/form.css';
import '../../../styles/components/page.css';
import '../../../styles/pages/admin-verification.css';

const sameIds = (a: number[], b: number[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

// Abre el documento en otra pestaña con una URL firmada de 5 minutos.
// La pestaña se abre antes del await para que el navegador no la bloquee.
async function openDocument(storagePath: string) {
  const tab = window.open('', '_blank');
  const { url, error } = await getDocumentUrl(storagePath);
  if (!url) {
    tab?.close();
    message.error(error ?? 'No se pudo abrir el documento');
    return;
  }
  if (tab) {
    tab.opener = null;
    tab.location.href = url;
  } else {
    window.location.href = url;
  }
}

// /admin/verificaciones/:id
export default function AdminVerificationReview() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  // Regresa a la lista con el mismo filtro con el que se abrió el detalle
  const backTo = `/admin/verificaciones${(location.state as { from?: string } | null)?.from ?? ''}`;
  const { review, loading, reload } = useTechnicianReview(id);
  const { categories, loading: categoriesLoading } = useCategories();
  const { tree, loading: zonesLoading } = useZones();

  // null = sin cambios: se muestra lo que ya tiene asignado
  const [draftCategories, setDraftCategories] = useState<number[] | null>(null);
  const [draftZones, setDraftZones] = useState<number[] | null>(null);
  const [busy, setBusy] = useState<'save' | 'verify' | 'reject' | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectForm] = Form.useForm<{ motivo: string }>();

  if (loading) {
    return (
      <div className="page is-narrow">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (!review) {
    return (
      <Result
        status="404"
        title="Técnico no encontrado"
        extra={
          <Button type="primary" onClick={() => navigate(backTo)}>
            Volver a verificaciones
          </Button>
        }
      />
    );
  }

  const { technician: t, documents } = review;
  const profile = t.profile;
  const name = profile ? fullName(profile) || 'Sin nombre' : 'Sin nombre';
  const statusKey =
    t.verificacion === 'pendiente'
      ? t.verificacion_solicitada_at
        ? 'en_revision'
        : 'pendiente'
      : t.verificacion;
  const status = VERIFICATION_STATUS[statusKey];
  const isVerified = t.verificacion === 'verificado';

  const selectedCategories = draftCategories ?? review.categoryIds;
  const selectedZones = draftZones ?? review.zoneIds;
  const dirty =
    !sameIds(selectedCategories, review.categoryIds) || !sameIds(selectedZones, review.zoneIds);

  const isNewDoc = (createdAt: string) =>
    !!t.rechazado_at && new Date(createdAt) > new Date(t.rechazado_at);

  // Guarda especialidades y zonas; devuelve false si falló
  const save = async (): Promise<boolean> => {
    if (!dirty) return true;
    const error = await saveAssignments(id, review, {
      categoryIds: selectedCategories,
      zoneIds: selectedZones,
    });
    if (error) {
      message.error(error);
      return false;
    }
    await reload();
    setDraftCategories(null);
    setDraftZones(null);
    return true;
  };

  const handleSave = async () => {
    setBusy('save');
    if (await save()) message.success('Especialidades y zonas guardadas');
    setBusy(null);
  };

  const handleVerify = async () => {
    setBusy('verify');
    const saved = await save();
    const error = saved ? await setVerification(id, 'verificado') : 'skip';
    setBusy(null);
    if (error === 'skip') return;
    if (error) return message.error(error);
    message.success(`${name} quedó verificado`);
    navigate(backTo);
  };

  const handleReject = async ({ motivo }: { motivo: string }) => {
    setBusy('reject');
    const error = await setVerification(id, 'rechazado', motivo.trim());
    setBusy(null);
    if (error) return message.error(error);
    setRejectOpen(false);
    message.success('Se notificó al técnico el motivo del rechazo');
    navigate(backTo);
  };

  return (
    <div className="page is-narrow">
      <header>
        <Link to={backTo} className="page-back">
          <ArrowLeftOutlined /> Verificaciones
        </Link>
        <div className="verification-review-heading">
          <h1 className="page-title">{name}</h1>
          <Tag color={status.color}>{status.label}</Tag>
        </div>
      </header>

      {profile && !profile.activo && (
        <Alert type="warning" showIcon title="Esta cuenta está desactivada" />
      )}
      {t.motivo_rechazo && t.rechazado_at && (
        <Alert
          type="error"
          showIcon
          title={`Rechazo anterior (${formatDateTime(t.rechazado_at)})`}
          description={t.motivo_rechazo}
        />
      )}

      <section className="surface-card">
        <h2 className="section-title">Datos del técnico</h2>
        <Descriptions
          column={{ xs: 1, sm: 2 }}
          size="small"
          items={[
            { key: 'tel', label: 'Teléfono', children: profile?.telefono ?? '—' },
            { key: 'exp', label: 'Experiencia', children: `${t.experiencia_anios} años` },
            { key: 'dir', label: 'Dirección', children: profile?.direccion ?? '—' },
            { key: 'zona', label: 'Zona donde vive', children: profile?.zona?.nombre ?? '—' },
            {
              key: 'reg',
              label: 'Registrado',
              children: profile ? formatDateTime(profile.created_at) : '—',
            },
            {
              key: 'env',
              label: 'Envió a revisión',
              children: t.verificacion_solicitada_at ? formatDateTime(t.verificacion_solicitada_at) : '—',
            },
            {
              key: 'desc',
              label: 'Descripción',
              span: 'filled',
              children: t.descripcion ?? 'Sin descripción',
            },
          ]}
        />
      </section>

      <section className="surface-card">
        <h2 className="section-title">Documentos</h2>
        {documents.length === 0 ? (
          <Empty description="No ha subido documentos" />
        ) : (
          <DocumentList
            documents={documents}
            renderExtra={(d) => (
              <>
                {isNewDoc(d.created_at) && <Tag color="blue">Nuevo</Tag>}
                <Button icon={<EyeOutlined />} onClick={() => void openDocument(d.storage_path)}>
                  Ver
                </Button>
              </>
            )}
          />
        )}
      </section>

      <section className="surface-card app-form">
        <h2 className="section-title">Especialidades y zonas de servicio</h2>
        <Form layout="vertical" requiredMark={false} component="div">
          <Form.Item label="Especialidades" extra="Al menos una para poder verificarlo.">
            {categoriesLoading ? (
              <Skeleton.Input active />
            ) : (
              <Checkbox.Group
                className="verification-categories"
                options={categories.map((c) => ({ label: c.nombre, value: c.id }))}
                value={selectedCategories}
                onChange={(v) => setDraftCategories(v)}
              />
            )}
          </Form.Item>

          <Form.Item
            label="Zonas donde da servicio"
            extra="Al menos una. Si eliges una zona padre, cubre todas sus subzonas."
          >
            <TreeSelect
              size="large"
              multiple
              treeCheckable
              showCheckedStrategy={TreeSelect.SHOW_PARENT}
              treeData={tree}
              loading={zonesLoading}
              value={selectedZones}
              onChange={(v) => setDraftZones(v as number[])}
              placeholder="Selecciona zonas"
              treeDefaultExpandAll
            />
          </Form.Item>
        </Form>
        <Button disabled={!dirty} loading={busy === 'save'} onClick={handleSave}>
          Guardar cambios
        </Button>
      </section>

      <div className="verification-actions">
        <Button
          size="large"
          danger
          icon={<CloseOutlined />}
          disabled={busy !== null}
          onClick={() => setRejectOpen(true)}
        >
          {isVerified ? 'Quitar verificación' : 'Rechazar'}
        </Button>
        {!isVerified && (
          <Button
            type="primary"
            size="large"
            icon={<CheckOutlined />}
            loading={busy === 'verify'}
            disabled={busy !== null && busy !== 'verify'}
            onClick={handleVerify}
          >
            {dirty ? 'Guardar y verificar' : 'Verificar'}
          </Button>
        )}
      </div>

      <Modal
        open={rejectOpen}
        onCancel={() => setRejectOpen(false)}
        afterClose={() => rejectForm.resetFields()}
        footer={null}
        centered
        width={480}
        title={isVerified ? 'Quitar verificación' : 'Rechazar verificación'}
      >
        {isVerified && (
          <Alert
            type="warning"
            showIcon
            className="verification-reject-warning"
            title="Sus solicitudes pendientes, aceptadas y en proceso se cancelarán y se avisará a los clientes."
          />
        )}
        <Form form={rejectForm} className="app-form" layout="vertical" requiredMark={false} onFinish={handleReject}>
          <Form.Item
            label="Motivo"
            name="motivo"
            extra="El técnico lo verá en su pantalla de verificación."
            rules={[
              { required: true, whitespace: true, message: 'Escribe el motivo' },
              { min: 10, message: 'Mínimo 10 caracteres' },
              { max: 500, message: 'Máximo 500 caracteres' },
            ]}
          >
            <Input.TextArea
              rows={4}
              maxLength={500}
              showCount
              placeholder="Ej.: La identificación no es legible, sube una foto más clara."
            />
          </Form.Item>
          <Button type="primary" danger htmlType="submit" size="large" block loading={busy === 'reject'}>
            {isVerified ? 'Quitar verificación' : 'Rechazar'}
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
