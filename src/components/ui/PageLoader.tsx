import { Spin } from 'antd';
import '../../styles/components/page-loader.css';

interface Props {
  // true: dentro del panel (no ocupa toda la pantalla)
  inline?: boolean;
}

export default function PageLoader({ inline = false }: Props) {
  return (
    <div className={`page-loader${inline ? ' is-inline' : ''}`}>
      <Spin size="large" />
    </div>
  );
}
