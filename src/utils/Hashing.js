/**
 * Crypto-js AES Encryption and Decryption
 */

import '../../global';
import Crypto from 'crypto-js';
const crypto = require('crypto');
const iv = Crypto.enc.Utf8.parse('dMitHORyqbeYVE0o');
const mode = Crypto.mode.CBC;

export const encryption = (seed, password) => {
  const encrypted = Crypto.AES.encrypt(seed, password, {
    iv,
    mode,
  });
  return encrypted.toString();
};

export const decryption = (cipher, password) => {
  const decrypted = Crypto.AES.decrypt(cipher, password, {
    iv,
    mode,
    padding: Crypto.pad.Pkcs7,
  });
  return decrypted.toString(Crypto.enc.Utf8);
  // return decrypted.toString();
};

export const hashing = (seed) => {
    const hash = crypto.createHash('sha256');
    return hash.update(seed).digest('hex');
}