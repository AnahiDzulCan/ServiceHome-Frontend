import { useMemo, useState } from 'react';
import {
  Button,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Skeleton,
  Switch,
  Tag,
  Tree,
  TreeSelect,
  message,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { deleteZone, saveZone } from '../api';
import { useAllZones } from '../hooks';
import type { ZoneFull, ZoneInput, ZoneNode } from '../types';
import { buildZoneTree, descendantIds } from '../zoneTree';
import '../../../styles/components/form.css';
import '../../../styles/components/page.css';
import '../../../styles/pages/admin-catalog.css';

const NAME_MAX = 80;

// null = cerrado; { parentId } = crear (opcionalmente dentro de otra zona); zona = editar
type Editing = null | { parentId: number | null } | ZoneFull;
const isZone = (e: Editing): e is ZoneFull => e !== null && 'id' in e;

// /admin/zonas — árbol: un técnico que cubre una zona padre cubre todas sus subzonas
export default function AdminZones() {
  const { zones, tree, loading, reload } = useAllZones();
  const byId = useMemo(() => new Map(zones.map((z) => [z.id, z])), [zones]);
  const [editing, setEditing] = useState<Editing>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form] = Form.useForm<ZoneInput>();
  const current = isZone(editing) ? editing : null;

  // Opciones de zona padre: todas menos la propia y sus subzonas (crearía un ciclo)
  const parentOptions = useMemo(() => {
    if (!current) return tree;
    const blocked = descendantIds(zones, current.id);
    return buildZoneTree(zones.filter((z) => !blocked.has(z.id)));
  }, [current, zones, tree]);

  const openEditor = (target: Editing) => {
    setEditing(target);
    form.setFieldsValue(
      isZone(target)
        ? { nombre: target.nombre, zona_padre_id: target.zona_padre_id, activa: target.activa }
        : { nombre: '', zona_padre_id: target?.parentId ?? null, activa: true },
    );
  };

  const handleSave = async (values: ZoneInput) => {
    setSaving(true);
    const error = await saveZone(current?.id ?? null, values);
    setSaving(false);
    if (error) return message.error(error);
    message.success(current ? 'Zona actualizada' : 'Zona creada');
    setEditing(null);
    await reload();
  };

  const handleDelete = async () => {
    if (!current) return;
    setDeleting(true);
    const error = await deleteZone(current.id);
    setDeleting(false);
    if (error) return message.error(error);
    message.success('Zona eliminada');
    setEditing(null);
    await reload();
  };

  const renderNode = (node: ZoneNode) => {
    const zone = byId.get(node.key);
    if (!zone) return node.title;
    return (
      <span className="zone-node">
        <span className={zone.activa ? 'zone-node-name' : 'zone-node-name is-inactive'}>{zone.nombre}</span>
        {!zone.activa && <Tag>Inactiva</Tag>}
        <span className="zone-node-actions">
          <Button
            size="small"
            type="text"
            icon={<PlusOutlined />}
            aria-label={`Agregar subzona a ${zone.nombre}`}
            title="Agregar subzona"
            onClick={(e) => {
              e.stopPropagation();
              openEditor({ parentId: zone.id });
            }}
          />
          <Button
            size="small"
            type="text"
            icon={<EditOutlined />}
            aria-label={`Editar ${zone.nombre}`}
            title="Editar"
            onClick={(e) => {
              e.stopPropagation();
              openEditor(zone);
            }}
          />
        </span>
      </span>
    );
  };

  return (
    <div className="page is-narrow">
      <header className="admin-catalog-header">
        <div>
          <h1 className="page-title">Zonas</h1>
          <p className="page-subtitle">
            Organízalas por niveles: un técnico asignado a una zona cubre también todas sus subzonas.
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={() => openEditor({ parentId: null })}
        >
          Nueva zona
        </Button>
      </header>

      <section className="surface-card">
        {loading ? (
          <Skeleton active paragraph={{ rows: 5 }} />
        ) : zones.length === 0 ? (
          <Empty description="Aún no hay zonas" />
        ) : (
          <Tree<ZoneNode>
            className="zone-tree"
            treeData={tree}
            titleRender={renderNode}
            defaultExpandAll
            blockNode
            selectable={false}
          />
        )}
        <p className="hint">
          Usa <PlusOutlined /> para agregar una subzona y <EditOutlined /> para editar, mover o desactivar.
        </p>
      </section>

      <Modal
        open={editing !== null}
        onCancel={() => setEditing(null)}
        footer={null}
        centered
        width={480}
        title={current ? `Editar ${current.nombre}` : 'Nueva zona'}
        forceRender
      >
        <Form<ZoneInput>
          form={form}
          className="app-form"
          layout="vertical"
          requiredMark={false}
          onFinish={handleSave}
        >
          <Form.Item
            label="Nombre"
            name="nombre"
            rules={[
              { required: true, whitespace: true, message: 'Escribe el nombre' },
              { max: NAME_MAX, message: `Máximo ${NAME_MAX} caracteres` },
            ]}
          >
            <Input size="large" maxLength={NAME_MAX} />
          </Form.Item>
          <Form.Item
            label="Dentro de (opcional)"
            name="zona_padre_id"
            extra="Vacío = zona principal. No puede quedar dentro de sí misma ni de sus subzonas."
          >
            <TreeSelect
              size="large"
              treeData={parentOptions}
              placeholder="Zona principal"
              allowClear
              treeDefaultExpandAll
              showSearch={{ treeNodeFilterProp: 'title' }}
            />
          </Form.Item>
          <Form.Item
            label="Activa"
            name="activa"
            valuePropName="checked"
            extra="Inactiva: no se puede elegir al registrarse, buscar ni solicitar. Sus subzonas no cambian."
          >
            <Switch />
          </Form.Item>

          <div className="admin-catalog-modal-actions">
            {current && (
              <Popconfirm
                title="¿Eliminar esta zona?"
                description="Solo es posible si nadie la usa y no tiene subzonas. Si no, desactívala."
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
              {current ? 'Guardar cambios' : 'Crear zona'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
