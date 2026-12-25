import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

/**
 * Clase utilitaria criptográfica basada en promesas para hashing y verificación
 * segura de contraseñas con bcrypt (resistente a ataques de temporización).
 */
export class CipherUtil {
  /**
   * Genera un salt aleatorio con 10 rondas de costo y retorna el hash bcrypt resultante.
   */
  public static async hashPassword(plainText: string): Promise<string> {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    return bcrypt.hash(plainText, salt);
  }

  /**
   * Compara una contraseña en texto plano contra un hash bcrypt en tiempo constante
   * (resistente a Timing Attacks).
   */
  public static async comparePassword(plainText: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plainText, hashed);
  }
}
