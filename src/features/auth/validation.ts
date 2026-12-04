import type { FormRule } from 'antd';

// Mismo mínimo que Supabase Auth (Minimum password length = 8)
export const PASSWORD_MIN = 8;

export const passwordRules: FormRule[] = [
  { required: true, message: 'Ingresa una contraseña' },
  { min: PASSWORD_MIN, message: `Mínimo ${PASSWORD_MIN} caracteres` },
];

// Regla para "Confirmar contraseña": debe coincidir con el campo `field`
export const confirmPasswordRules = (field: string): FormRule[] => [
  { required: true, message: 'Confirma tu contraseña' },
  ({ getFieldValue }) => ({
    validator(_, value) {
      return !value || getFieldValue(field) === value
        ? Promise.resolve()
        : Promise.reject(new Error('Las contraseñas no coinciden'));
    },
  }),
];

// Misma regex que el trigger handle_new_user (si no cumple, la base lo ignora sin avisar)
export const PHONE_PATTERN = /^[0-9+() -]{7,20}$/;
