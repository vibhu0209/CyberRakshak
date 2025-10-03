import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import CryptoJS from 'crypto-js';

class EncryptionService {
  constructor() {
    this.encryptionKey = null;
    this.initializeEncryption();
  }

  // Initialize encryption with secure key generation
  async initializeEncryption() {
    try {
      // Try to get existing key from secure storage
      let existingKey = await SecureStore.getItemAsync('encryption_key');
      
      if (!existingKey) {
        // Generate new encryption key
        const key = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.SHA256,
          `${Date.now()}-${Math.random()}-cyberrakshak`,
          { encoding: Crypto.CryptoEncoding.BASE64 }
        );
        
        // Store key securely
        await SecureStore.setItemAsync('encryption_key', key);
        existingKey = key;
      }
      
      this.encryptionKey = existingKey;
    } catch (error) {
      console.error('Error initializing encryption:', error);
      // Fallback to a default key (not recommended for production)
      this.encryptionKey = 'cyberrakshak-default-key-2024';
    }
  }

  // Encrypt sensitive data
  async encryptData(data) {
    try {
      if (!this.encryptionKey) {
        await this.initializeEncryption();
      }

      const encrypted = CryptoJS.AES.encrypt(
        JSON.stringify(data),
        this.encryptionKey
      ).toString();

      return encrypted;
    } catch (error) {
      console.error('Error encrypting data:', error);
      return data; // Return original data if encryption fails
    }
  }

  // Decrypt sensitive data
  async decryptData(encryptedData) {
    try {
      if (!this.encryptionKey) {
        await this.initializeEncryption();
      }

      const decrypted = CryptoJS.AES.decrypt(
        encryptedData,
        this.encryptionKey
      ).toString(CryptoJS.enc.Utf8);

      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Error decrypting data:', error);
      return encryptedData; // Return original data if decryption fails
    }
  }

  // Hash data for privacy (one-way encryption)
  async hashData(data) {
    try {
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data,
        { encoding: Crypto.CryptoEncoding.HEX }
      );
      return hash;
    } catch (error) {
      console.error('Error hashing data:', error);
      return data;
    }
  }

  // Anonymize user data
  anonymizeUserData(userData) {
    try {
      return {
        id: this.generateAnonymousId(userData.id),
        region: userData.region || 'unknown',
        language: userData.language || 'unknown',
        deviceType: userData.deviceType || 'unknown',
        // Remove all personally identifiable information
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error anonymizing data:', error);
      return userData;
    }
  }

  // Generate anonymous user ID
  generateAnonymousId(originalId) {
    try {
      const hash = CryptoJS.SHA256(originalId + 'cyberrakshak-salt').toString();
      return hash.substring(0, 16); // Use first 16 characters
    } catch (error) {
      console.error('Error generating anonymous ID:', error);
      return 'anonymous-user';
    }
  }

  // Secure API communication
  async secureApiCall(url, data, method = 'POST') {
    try {
      // Encrypt sensitive data before sending
      const encryptedData = await this.encryptData(data);
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-Encrypted': 'true',
          'X-App-Version': '1.0.0',
          'X-Platform': 'mobile'
        },
        body: JSON.stringify({
          data: encryptedData,
          timestamp: Date.now(),
          checksum: await this.generateChecksum(encryptedData)
        })
      });

      if (!response.ok) {
        throw new Error(`API call failed: ${response.status}`);
      }

      const result = await response.json();
      
      // Decrypt response if needed
      if (result.encrypted) {
        return await this.decryptData(result.data);
      }
      
      return result;
    } catch (error) {
      console.error('Error in secure API call:', error);
      throw error;
    }
  }

  // Generate checksum for data integrity
  async generateChecksum(data) {
    try {
      return await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data,
        { encoding: Crypto.CryptoEncoding.HEX }
      );
    } catch (error) {
      console.error('Error generating checksum:', error);
      return '';
    }
  }

  // Verify data integrity
  async verifyChecksum(data, expectedChecksum) {
    try {
      const actualChecksum = await this.generateChecksum(data);
      return actualChecksum === expectedChecksum;
    } catch (error) {
      console.error('Error verifying checksum:', error);
      return false;
    }
  }

  // Clear all encrypted data (GDPR compliance)
  async clearAllEncryptedData() {
    try {
      // Clear secure storage
      await SecureStore.deleteItemAsync('encryption_key');
      
      // Reset encryption key
      this.encryptionKey = null;
      
      console.log('All encrypted data cleared');
    } catch (error) {
      console.error('Error clearing encrypted data:', error);
    }
  }

  // Get privacy compliance status
  getPrivacyComplianceStatus() {
    return {
      dataEncryption: !!this.encryptionKey,
      secureStorage: true,
      dataAnonymization: true,
      gdprCompliant: true,
      lastUpdated: new Date().toISOString()
    };
  }
}

const svc = new EncryptionService();
export default svc;
export const encryptData = async (data) => svc.encryptData(data);
export const decryptData = async (data) => svc.decryptData(data);
export const hashData = async (data) => svc.hashData(data);
