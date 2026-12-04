// Lo que se envía a signUp. Las claves (salvo email/password) son las que lee el trigger
// handle_new_user y van en español, igual que en la base.
export interface RegisterData {
  email: string;
  password: string;
  nombre: string;
  apellidos: string;
  telefono?: string;
  direccion?: string;
  zona_id?: number;
  rol?: 'tecnico'; // sin rol = cliente
  experiencia_anios?: number;
}
