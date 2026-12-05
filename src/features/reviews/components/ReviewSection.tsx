import { useState } from 'react';
import { Button, Form, Input, Rate, message } from 'antd';
import { StarOutlined } from '@ant-design/icons';
import { useAuth } from '../../auth/hooks';
import type { RequestRow } from '../../requests/types';
import { createReview } from '../api';
import { COMMENT_MAX, RATING_LABELS } from '../constants';
import '../../../styles/components/form.css';
import '../../../styles/components/page.css';
import '../../../styles/components/review.css';

interface Props {
  viewer: 'cliente' | 'tecnico';
  request: RequestRow;
  onReviewed: () => Promise<void>;
}

interface ReviewValues {
  calificacion: number;
  comentario?: string;
}

// Calificación de una solicitud finalizada: formulario para el cliente o la reseña ya enviada
export default function ReviewSection({ viewer, request, onReviewed }: Props) {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const isClient = viewer === 'cliente';

  // Ya calificada: la ven ambos
  if (request.calificacion !== null) {
    return (
      <section className="surface-card">
        <h2 className="section-title">{isClient ? 'Tu calificación' : 'Calificación del cliente'}</h2>
        <div className="review-stars">
          <Rate disabled value={request.calificacion} />
          <span className="review-stars-label">{RATING_LABELS[request.calificacion - 1]}</span>
        </div>
        {request.comentario && <p className="review-comment">“{request.comentario}”</p>}
      </section>
    );
  }

  if (!isClient) {
    return (
      <section className="surface-card">
        <h2 className="section-title">Calificación del cliente</h2>
        <p className="hint review-pending">El cliente aún no califica este servicio.</p>
      </section>
    );
  }

  const handleFinish = async (values: ReviewValues) => {
    if (!user || !request.id || !request.tecnico_id) return;
    setSubmitting(true);
    const error = await createReview({
      requestId: request.id,
      clienteId: user.profile.id,
      tecnicoId: request.tecnico_id,
      calificacion: values.calificacion,
      comentario: values.comentario,
    });
    setSubmitting(false);
    if (error) return message.error(error);
    message.success('¡Gracias por tu calificación!');
    await onReviewed();
  };

  return (
    <section className="surface-card">
      <h2 className="section-title">Califica al técnico</h2>
      <Form<ReviewValues>
        className="app-form"
        layout="vertical"
        requiredMark={false}
        onFinish={handleFinish}
      >
        <Form.Item
          label="¿Cómo fue el servicio?"
          name="calificacion"
          rules={[{ required: true, message: 'Elige de 1 a 5 estrellas' }]}
        >
          <Rate className="review-rate-input" tooltips={RATING_LABELS} />
        </Form.Item>
        <Form.Item
          label="Comentario (opcional)"
          name="comentario"
          rules={[{ max: COMMENT_MAX, message: `Máximo ${COMMENT_MAX} caracteres` }]}
        >
          <Input.TextArea
            rows={3}
            maxLength={COMMENT_MAX}
            showCount
            placeholder="Cuéntale a otros clientes cómo te fue."
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          icon={<StarOutlined />}
          loading={submitting}
        >
          Enviar calificación
        </Button>
      </Form>
    </section>
  );
}
