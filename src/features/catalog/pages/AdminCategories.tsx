import { useState } from 'react';
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Switch,
  Table,
  Tag,
  message,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { formatMoney } from '../../../utils/format';
import { deleteCategory, saveCategory } from '../api';
import { renderCategoryIcon } from '../categoryIcons';
import { useAllCategories } from '../hooks';
import type { CategoryFull, CategoryInput } from '../types';
import '../../../styles/components/form.css';
import '../../../styles/components/page.css';
import '../../../styles/pages/admin-catalog.css';

const NAME_MAX = 60;
const DESCRIPTION_MAX = 300;

// null = cerrado; 'new' = crear; categoría = editar
type Editing = null | 'new' | CategoryFull;

// /admin/categorias
export default function AdminCategories() {
  const { categories, loading, reload } = useAllCategories();
  const [editing, setEditing] = useState<Editing>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form] = Form.useForm<CategoryInput>();
  const current = editing !== null && editing !== 'new' ? editing : null;

  const openEditor = (target: 'new' | CategoryFull) => {
    setEditing(target);
    form.setFieldsValue(
      target === 'new'
        ? { nombre: '', descripcion: '', mano_obra_max: null, activa: true }
        : {
            nombre: target.nombre,
            descripcion: target.descripcion ?? '',
            mano_obra_max: target.mano_obra_max,
            activa: target.activa,
          },
    );
  };

  const handleSave = async (values: CategoryInput) => {
    setSaving(true);
    const error = await saveCategory(current?.id ?? null, values);
    setSaving(false);
    if (error) return message.error(error);
    message.success(current ? 'Categoría actualizada' : 'Categoría creada');
    setEditing(null);
    await reload();
  };

  const handleDelete = async () => {
    if (!current) return;
    setDeleting(true);
    const error = await deleteCategory(current.id);
    setDeleting(false);
    if (error) return message.error(error);
    message.success('Categoría eliminada');
    setEditing(null);
    await reload();
  };

  const columns = [
    {
      title: 'Categoría',
      key: 'nombre',
      render: (_: unknown, c: CategoryFull) => (
        <span className="admin-catalog-name">
          <span className="admin-catalog-icon">{renderCategoryIcon(c.nombre, { size: 18 })}</span>
          {c.nombre}
        </span>
      ),
    },
    {
      title: 'Descripción',
      dataIndex: 'descripcion',
      key: 'desc',
      render: (d: string | null) => d ?? <span className="hint">—</span>,
    },
    {
      title: 'Tope de mano de obra',
      dataIndex: 'mano_obra_max',
      key: 'max',
      align: 'right' as const,
      render: (v: number | null) => (v !== null ? formatMoney(v) : <span className="hint">Sin tope</span>),
    },
    {
      title: 'Estado',
      dataIndex: 'activa',
      key: 'activa',
      render: (a: boolean) => (a ? <Tag color="success">Activa</Tag> : <Tag>Inactiva</Tag>),
    },
    {
      title: '',
      key: 'acciones',
      render: (_: unknown, c: CategoryFull) => (
        <Button size="small" icon={<EditOutlined />} onClick={() => openEditor(c)}>
          Editar
        </Button>
      ),
    },
  ];

  return (
    <div className="page">
      <header className="admin-catalog-header">
        <div>
          <h1 className="page-title">Categorías</h1>
          <p className="page-subtitle">
            Los servicios que ofrecen los técnicos. Desactiva una para dejar de recibir solicitudes en ella.
          </p>
        </div>
        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => openEditor('new')}>
          Nueva categoría
        </Button>
      </header>

      <section className="surface-card">
        <Table
          size="middle"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={categories}
          pagination={false}
          scroll={{ x: true }}
          locale={{ emptyText: 'Aún no hay categorías' }}
        />
      </section>

      <Modal
        open={editing !== null}
        onCancel={() => setEditing(null)}
        footer={null}
        centered
        width={480}
        title={current ? `Editar ${current.nombre}` : 'Nueva categoría'}
        forceRender
      >
        <Form<CategoryInput>
          form={form}
          className="app-form"
          layout="vertical"
          requiredMark={false}
          onFinish={handleSave}
        >
          <Form.Item
            label="Nombre"
            name="nombre"
            extra="Plomería, Jardinería y Electricidad tienen ícono propio; las demás usan uno genérico."
            rules={[
              { required: true, whitespace: true, message: 'Escribe el nombre' },
              { max: NAME_MAX, message: `Máximo ${NAME_MAX} caracteres` },
            ]}
          >
            <Input size="large" maxLength={NAME_MAX} />
          </Form.Item>
          <Form.Item
            label="Descripción (opcional)"
            name="descripcion"
            extra="Se muestra al cliente cuando busca técnicos de esta categoría."
            rules={[{ max: DESCRIPTION_MAX, message: `Máximo ${DESCRIPTION_MAX} caracteres` }]}
          >
            <Input.TextArea rows={3} maxLength={DESCRIPTION_MAX} showCount />
          </Form.Item>
          <Form.Item
            label="Tope de mano de obra (opcional)"
            name="mano_obra_max"
            extra="Si el técnico cobra más, debe justificarlo y la factura aparece en Facturas. Vacío = sin tope."
          >
            <InputNumber size="large" prefix="$" min={0} precision={2} step={100} placeholder="Sin tope" />
          </Form.Item>
          <Form.Item
            label="Activa"
            name="activa"
            valuePropName="checked"
            extra="Inactiva: no aparece al buscar ni se puede solicitar. Las solicitudes existentes no cambian."
          >
            <Switch />
          </Form.Item>

          <div className="admin-catalog-modal-actions">
            {current && (
              <Popconfirm
                title="¿Eliminar esta categoría?"
                description="Solo es posible si nadie la usa. Si tiene solicitudes o técnicos, desactívala."
                okText="Eliminar"
                okButtonProps={{ danger: true }}
                cancelText="Cancelar"
                onConfirm={handleDelete}
              >
                <Button danger icon={<DeleteOutlined />} loading={deleting}>
                  Eliminar
                </Button>
              </Popconfirm>
            )}
            <Button type="primary" htmlType="submit" size="large" loading={saving}>
              {current ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
