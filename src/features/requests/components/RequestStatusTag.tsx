import { Tag } from 'antd';
import { REQUEST_STATUS } from '../constants';
import type { RequestStatus } from '../types';

export default function RequestStatusTag({ status }: { status: RequestStatus }) {
  const { label, color } = REQUEST_STATUS[status];
  return <Tag color={color}>{label}</Tag>;
}
