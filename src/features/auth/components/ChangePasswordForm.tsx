import { useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { updatePassword } from '../api';
import { confirmPasswordRules, passwordRules } from '../validation';
import '../../../styles/components/form.css';

interface PasswordValues {
  password: string;
  confirmPassword: string;
}

// Cambiar la contraseña con la sesión actual (mismas reglas que el registro)
export default function ChangePasswordForm() {
  const [form] = Form.useForm<PasswordValues>();
  const [saving, setSaving] = useState(false);

  const handleFinish = async ({ password }: PasswordValues) => {
    setSaving(true);
    const error = await updatePassword(password);
    setSaving(false);
    if (error) return message.error(error);
    message.success('Tu contraseña se actualizó');
    form.resetFields();
  };

  return (
    <Form<PasswordValues>
      form={form}
      className="app-form"
      layout="vertical"
      requiredMark={false}
      onFinish={handleFinish}
    >
      <div className="app-form-row">
        <Form.Item label="Nueva contraseña" name="password" rules={passwordRules} hasFeedback>
          <Input.Password size="large" prefix={<LockOutlined />} autoComplete="new-password" />
        </Form.Item>
        <Form.Item
          label="Confirmar contraseña"
          name="confirmPassword"
          dependencies={['password']}
          rules={confirmPasswordRules('password')}
          hasFeedback
        >
          <Input.Password size="large" prefix={<LockOutlined />} autoComplete="new-password" />
        </Form.Item>
      </div>
      <Button htmlType="submit" size="large" loading={saving}>
        Cambiar contraseña
      </Button>
    </Form>
  );
}
