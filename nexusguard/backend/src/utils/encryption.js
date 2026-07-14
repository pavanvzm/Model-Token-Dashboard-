import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

/**
 * Encrypts plaintext using AES-256-GCM
 * @param {string} text - Plaintext to encrypt
 * @returns {string} Base64 encoded encrypted data (iv + authTag + ciphertext)
 */
export const encrypt = (text) => {
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'utf8').slice(0, 32);
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  
  const authTag = cipher.getAuthTag().toString('base64');
  
  // Combine iv + authTag + encrypted data
  return `${iv.toString('base64')}:${authTag}:${encrypted}`;
};

/**
 * Decrypts ciphertext using AES-256-GCM
 * @param {string} encryptedText - Base64 encoded encrypted data
 * @returns {string} Decrypted plaintext
 */
export const decrypt = (encryptedText) => {
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'utf8').slice(0, 32);
  const parts = encryptedText.split(':');
  
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted data format');
  }
  
  const iv = Buffer.from(parts[0], 'base64');
  const authTag = Buffer.from(parts[1], 'base64');
  const encrypted = parts[2];
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

/**
 * Hashes a value using SHA-256 (for audit logs, non-reversible)
 * @param {string} data - Data to hash
 * @returns {string} Hex-encoded hash
 */
export const hash = (data) => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Generates a secure random string for API key IDs
 * @param {number} length - Length of the generated string
 * @returns {string} Random hex string
 */
export const generateSecureId = (length = 32) => {
  return crypto.randomBytes(length / 2).toString('hex');
};
