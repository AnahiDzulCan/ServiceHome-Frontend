import { useState } from 'react';
import { Alert, Button, Form, Input, InputNumber, Modal, Result, Skeleton, message } from 'antd';
import { ArrowLeftOutlined, DeleteOutlined, FileDoneOutlined, PlusOutlined } from '@ant-design/icons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatMoney } from '../../../utils/format';
import { closeRequest, type MaterialInput } from '../api';
import { invoiceTotals, lineTotal } from '../calc';
import {
  DEFAULT_UNIT,
  JUSTIFICATION_MAX,
  JUSTIFICATION_MIN,
  LABOR_MAX,
  MATERIAL_DESCRIPTION_MAX,
  MATERIAL_PRICE_MAX,
  MATERIAL_QUANTITY_MAX,
  MATERIAL_UNIT_MAX,
  MATERIALS_MAX,
  NOTES_MAX,
} from '../constants';
import { useCloseContext } from '../hooks';
import '../../../styles/components/form.css';
import '../../../styles/components/page.css';
import '../../../styles/pages/close-service.css';

interface CloseValues {
  mano_obra: number;
  materiales?: MaterialInput[];
  justificacion?: string;
  notas?: string;
}

// /tecnico/solicitudes/:id/cerrar — genera la factura con rpc('cerrar_solicitud')
export default function CloseService() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { context, loading } = useCloseContext(id);
  const [form] = Form.useForm<CloseValues>();
  const [modal, modalContext] = Modal.useModal();
  const [submitting, setSubmitting] = useState(false);

  // Se recalculan al escribir, para el resumen y la justificación
  const manoObra = Form.useWatch('mano_obra', form);
  const materiales = Form.useWatch('materiales', form) ?? [];
  const totals = invoiceTotals(manoObra, materiales);

  const detailPath = `/tecnico/solicitudes/${id}`;

  if (loading) {
    return (
      <div className="page is-narrow">
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (!context || context.request.estado !== 'en_proceso') {
    return (
      <Result
        status="info"
        title={context ? 'Esta solicitud no está en proceso' : 'Solicitud no encontrada'}
        subTitle="Solo se puede cerrar un servicio que ya iniciaste."
        extra={
          <Button type="primary" onClick={() => navigate(context ? detailPath : '/tecnico/solicitudes')}>
            Volver
          </Button>
        }
      />
    );
  }

  const { request, manoObraMax } = context;
  const exceeds = manoObraMax !== null && (manoObra ?? 0) > manoObraMax;

  const submit = async (values: CloseValues) => {
    setSubmitting(true);
    const { error } = await closeRequest({
      requestId: id,
      manoObra: values.mano_obra,
      materiales: values.materiales ?? [],
      justificacion: exceeds ? values.justificacion : undefined,
      notas: values.notas,
    });
    setSubmitting(false);
    if (error) return message.error(error);
    message.success('Servicio cerrado. Se generó la factura.');
    navigate(detailPath, { replace: true });
  };

  // Confirmación final: la factura no se puede modificar después
  const handleFinish = (values: CloseValues) => {
    modal.confirm({
      title: '¿Cerrar el servicio?',
      content: `Se generará la factura por ${formatMoney(totals.total)} y la solicitud pasará a finalizada. Después no podrás modificarla.`,
      okText: 'Sí, cerrar servicio',
      cancelText: 'Revisar',
      onOk: () => submit(values),
    });
  };

  return (
    <div className="page is-narrow">
      {modalContext}
      <header>
        <Link to={detailPath} className="page-back">
          <ArrowLeftOutlined /> Solicitud
        </Link>
        <h1 className="page-title">Cerrar servicio</h1>
        <p className="page-subtitle">
          {request.categoria} · {request.cliente_nombre ?? 'Cliente'}
        </p>
      </header>

      <Form<CloseValues>
        form={form}
        className="app-form close-service"
        layout="vertical"
        requiredMark={false}
        onFinish={handleFinish}
      >
        <section className="surface-card">
          <h2 className="section-title">Mano de obra</h2>
          <Form.Item
            label="Monto"
            name="mano_obra"
            extra={
              manoObraMax !== null
                ? `Referencia de la categoría: hasta ${formatMoney(manoObraMax)}.`
                : 'Esta categoría no tiene un tope de referencia.'
            }
            rules={[{ required: true, message: 'Indica el costo de la mano de obra' }]}
          >
            <InputNumber size="large" prefix="$" min={0} max={LABOR_MAX} precision={2} step={50} />
          </Form.Item>

          {exceeds && (
            <>
              <Alert
                type="warning"
                showIcon
                className="close-service-alert"
                title={`El monto supera la referencia de ${formatMoney(manoObraMax)}`}
                description="Explica el motivo; el administrador revisa las facturas que se exceden."
              />
              <Form.Item
                label="Justificación"
                name="justificacion"
                rules={[
                  { required: true, whitespace: true, message: 'Explica por qué se excede la referencia' },
                  { min: JUSTIFICATION_MIN, message: `Mínimo ${JUSTIFICATION_MIN} caracteres` },
                  { max: JUSTIFICATION_MAX, message: `Máximo ${JUSTIFICATION_MAX} caracteres` },
                ]}
              >
                <Input.TextArea rows={3} maxLength={JUSTIFICATION_MAX} showCount />
              </Form.Item>
            </>
          )}
        </section>

        <section className="surface-card">
          <h2 className="section-title">Materiales</h2>
          <Form.List name="materiales">
            {(fields, { add, remove }) => (
              <>
                {fields.length === 0 && (
                  <p className="hint close-service-empty">
                    Si no usaste materiales, deja esta sección vacía.
                  </p>
                )}
                {fields.map(({ key, name }, index) => (
                  <div key={key} className="material-row">
                    <div className="material-row-header">
                      <span className="material-row-title">Material {index + 1}</span>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        aria-label={`Quitar material ${index + 1}`}
                        onClick={() => remove(name)}
                      />
                    </div>
                    <Form.Item
                      label="Descripción"
                      name={[name, 'descripcion']}
                      rules={[
                        { required: true, whitespace: true, message: 'Describe el material' },
                        { max: MATERIAL_DESCRIPTION_MAX, message: `Máximo ${MATERIAL_DESCRIPTION_MAX} caracteres` },
                      ]}
                    >
                      <Input size="large" placeholder="Ej.: Tubo PVC de 1/2 pulgada" />
                    </Form.Item>
                    <div className="material-row-numbers">
                      <Form.Item
                        label="Cantidad"
                        name={[name, 'cantidad']}
                        rules={[{ required: true, message: 'Requerida' }]}
                      >
                        <InputNumber size="large" min={0.01} max={MATERIAL_QUANTITY_MAX} precision={2} />
                      </Form.Item>
                      <Form.Item
                        label="Unidad"
                        name={[name, 'unidad']}
                        rules={[{ max: MATERIAL_UNIT_MAX, message: `Máx. ${MATERIAL_UNIT_MAX}` }]}
                      >
                        <Input size="large" placeholder={DEFAULT_UNIT} />
                      </Form.Item>
                      <Form.Item
                        label="Precio unitario"
                        name={[name, 'precio_unitario']}
                        rules={[{ required: true, message: 'Requerido' }]}
                      >
                        <InputNumber size="large" prefix="$" min={0} max={MATERIAL_PRICE_MAX} precision={2} />
                      </Form.Item>
                    </div>
                    <p className="material-row-total">
                      Importe:{' '}
                      <strong>
                        {formatMoney(lineTotal(materiales[index]?.cantidad, materiales[index]?.precio_unitario))}
                      </strong>
                    </p>
                  </div>
                ))}
                <Button
                  type="dashed"
                  size="large"
                  block
                  icon={<PlusOutlined />}
                  disabled={fields.length >= MATERIALS_MAX}
                  onClick={() => add({ unidad: DEFAULT_UNIT })}
                >
                  {fields.length >= MATERIALS_MAX ? `Máximo ${MATERIALS_MAX} materiales` : 'Agregar material'}
                </Button>
              </>
            )}
          </Form.List>
        </section>

        <section className="surface-card">
          <h2 className="section-title">Notas (opcional)</h2>
          <Form.Item name="notas" rules={[{ max: NOTES_MAX, message: `Máximo ${NOTES_MAX} caracteres` }]}>
            <Input.TextArea
              rows={3}
              maxLength={NOTES_MAX}
              showCount
              placeholder="Garantía, recomendaciones para el cliente…"
            />
          </Form.Item>
        </section>

        <section className="surface-card close-service-summary">
          <dl>
            <div>
              <dt>Mano de obra</dt>
              <dd>{formatMoney(totals.labor)}</dd>
            </div>
            <div>
              <dt>Materiales</dt>
              <dd>{formatMoney(totals.materials)}</dd>
            </div>
            <div className="is-total">
              <dt>Total</dt>
              <dd>{formatMoney(totals.total)}</dd>
            </div>
          </dl>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            icon={<FileDoneOutlined />}
            loading={submitting}
          >
            Cerrar servicio y generar factura
          </Button>
        </section>
      </Form>
    </div>
  );
}
