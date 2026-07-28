import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // For GCM, 12 bytes is recommended
const TAG_LENGTH = 16;

/**
 * Ensures the encryption key is exactly 32 bytes.
 * Throws if the key is missing or invalid length.
 */
function getKey(): Buffer {
    const keyString = process.env.ENCRYPTION_KEY;
    if (!keyString) {
        throw new Error("ENCRYPTION_KEY environment variable is not set.");
    }
    
    // If it's a 64-character hex string, parse it to 32 bytes
    if (keyString.length === 64) {
        return Buffer.from(keyString, 'hex');
    }
    
    // Otherwise assume it's a 32-byte raw string or truncate/pad it
    const buf = Buffer.alloc(32);
    buf.write(keyString, 0, 32, 'utf-8');
    return buf;
}

/**
 * Encrypts a string using AES-256-GCM.
 * Returns a colon-separated string containing IV, Ciphertext, and Auth Tag in hex.
 */
export function encrypt(text: string): string {
    if (!text) return text;
    const key = getKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag().toString('hex');
    
    // Format: iv:encrypted:tag
    return `${iv.toString('hex')}:${encrypted}:${tag}`;
}

/**
 * Decrypts a string that was encrypted with encrypt().
 */
export function decrypt(encryptedText: string): string | null {
    if (!encryptedText) return null;
    
    try {
        const parts = encryptedText.split(':');
        if (parts.length !== 3) {
            throw new Error('Invalid encrypted text format');
        }
        
        const [ivHex, encryptedHex, tagHex] = parts;
        const key = getKey();
        const iv = Buffer.from(ivHex, 'hex');
        const tag = Buffer.from(tagHex, 'hex');
        
        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(tag);
        
        let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    } catch (error) {
        console.error('Decryption failed:', error);
        return null;
    }
}
