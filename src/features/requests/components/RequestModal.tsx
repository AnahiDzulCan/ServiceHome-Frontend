import { useState } from 'react';
import { Button, Form, Input, Modal, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks';
import type { Category } from '../../catalog/types';
import { fullName, toDateInput } from '../../../utils/format';
import { createRequest } from '../api';
import { ADDRESS_MAX, ADDRESS_MIN, DESCRIPTION_MAX, DESCRIPTION_MIN } from '../constants';
import type { TechnicianResult } from '../types';
import '../../../styles/components/form.css';
import '../../../styles/components/request-modal.css';

interface RequestValues {
  direccion: string;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:mm
  descripcion: string;
}

interface Props {
  category: Category | null;
  technician: TechnicianResult | null;
  zonaId: number | null;
  open: boolean;
  onClose: () => void;
}

// Crea la solicitud con el técnico elegido en la búsqueda y abre su detalle
export default function RequestModal({ category, technician, zonaId, open, onClose }: Props) {
  const [form] = Form.useForm<RequestValues>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values: RequestValues) => {
    if (!user || !category || !technician || !zonaId) return;

    setSubmitting(true);
    const { id, error } = await createRequest({
      clienteId: user.profile.id,
      tecnicoId: technician.id,
      categoriaId: category.id,
      zonaId,
      descripcion: values.descripcion.trim(),
      direccion: values.direccion.trim(),
      // fecha + hora locales → ISO (la base guarda timestamptz)
      fechaProgramada: new Date(`${values.fecha}T${values.hora}`).toISOString(),
    });
    setSubmitting(false);

    // Errores del trigger (límites anti-spam, técnico no disponible…) vienen en español
    if (error || !id) return message.error(error ?? 'No se pudo crear la solicitud');

    message.success('Solicitud enviada. Te avisaremos cuando el técnico responda.');
    onClose();
    navigate(`/cliente/solicitudes/${id}`);
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      afterClose={() => form.resetFields()}
      footer={null}
      centered
      width={480}
      className="request-modal"
      title={
        <div>
          <h2 className="request-modal-title">Solicitar {category?.nombre.toLowerCase()}</h2>
          {technician && (
            <p className="request-modal-subtitle">con {fullName(technician)}</p>
          )}
        </div>
      }
    >
      <Form<RequestValues>
        form={form}
        className="app-form request-form"
        layout="vertical"
        requiredMark={false}
        initialValues={{
          fecha: toDateInput(1),
          hora: '10:00',
          direccion: user?.profile.direccion ?? '',
        }}
        onFinish={handleFinish}
      >
        <Form.Item
          label="Describe el problema"
          name="descripcion"
          rules={[
            { required: true, whitespace: true, message: 'Cuéntale al técnico qué necesitas' },
            { min: DESCRIPTION_MIN, message: `Mínimo ${DESCRIPTION_MIN} caracteres` },
            { max: DESCRIPTION_MAX, message: `Máximo ${DESCRIPTION_MAX} caracteres` },
          ]}
        >
          <Input.TextArea
            rows={4}
            maxLength={DESCRIPTION_MAX}
            showCount
            placeholder="Ej.: Gotea la llave del lavabo desde hace dos días."
          />
        </Form.Item>

        <Form.Item
          label="Dirección del servicio"
          name="direccion"
          rules={[
            { required: true, whitespace: true, message: 'Ingresa la dirección del servicio' },
            { min: ADDRESS_MIN, message: `Mínimo ${ADDRESS_MIN} caracteres` },
            { max: ADDRESS_MAX, message: `Máximo ${ADDRESS_MAX} caracteres` },
          ]}
        >
          <Input size="large" placeholder="Calle, número y colonia" autoComplete="street-address" />
        </Form.Item>

        <div className="request-form-row">
          <Form.Item
            label="Fecha"
            name="fecha"
            rules={[{ required: true, message: 'Elige la fecha' }]}
          >
            <Input size="large" type="date" min={toDateInput(0)} />
          </Form.Item>

          <Form.Item
            label="Hora"
            name="hora"
            dependencies={['fecha']}
            rules={[
              { required: true, message: 'Elige la hora' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const fecha = getFieldValue('fecha');
                  if (!fecha || !value) return Promise.resolve();
                  const chosen = new Date(`${fecha}T${value}`);
                  return chosen.getTime() > Date.now()
                    ? Promise.resolve()
                    : Promise.reject(new Error('Elige una fecha y hora futuras'));
                },
              }),
            ]}
          >
            <Input size="large" type="time" />
          </Form.Item>
        </div>

        <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
          Enviar solicitud
        </Button>
      </Form>
    </Modal>
  );
}
