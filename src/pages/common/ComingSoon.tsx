import type { ReactNode } from 'react';
import { Result } from 'antd';
import { ToolOutlined } from '@ant-design/icons';

interface Props {
  title: string;
  extra?: ReactNode;
}

// Pantalla temporal para rutas que ya existen en el mapa pero aún no se construyen
export default function ComingSoon({ title, extra }: Props) {
  return (
    <Result
      icon={<ToolOutlined />}
      title={title}
      subTitle="Esta pantalla está en construcción."
      extra={extra}
    />
  );
}
