import SqliteService, {ENCRYPTED_SEED, CIPHER_PIN} from "../services/SqliteService";
import {encryption, decryption, hashing} from './Hashing';
import { getUniqueId } from "react-native-device-info";

async function queryDB() {
    let sqliteService = new SqliteService();
    let info = await sqliteService.readDB();

    // if(!info) throw new Error('DB is empty')
    return info;
}

export async function hasSeed() {
    let info = await queryDB();
    return Boolean(info[ENCRYPTED_SEED] && info[CIPHER_PIN]);
}

export async function encrypting(seed, pin) {
    if(!seed) throw new Error('Seed is required')
    if(!pin) throw new Error('Pin is required')

    let uniqueId = getUniqueId();
    let encryptedSeed  = encryption(seed, uniqueId);
    let cipherPin = encryption(hashing(pin), uniqueId)

    return {encryptedSeed, cipherPin}

    // let sqliteService = new SqliteService();
    // await sqliteService.updateDB({
    //     [ENCRYPTED_SEED]: encryptedSeed,
    //     [CIPHER_PIN]: cipherPin,
    // })
} 

// export async function exportSeed(pin) {
//     if(!pin) throw new Error('Pin is required')
    
//     let info = await queryDB();
//     if(!info[ENCRYPTED_SEED]) throw new Error('Cannot find cipher in DB')
//     if(!info[HASH_SEED]) throw new Error('Cannot find hash seed in DB')

//     let hashSeed = info[HASH_SEED];
//     let cipher = info[ENCRYPTED_SEED];
//     let rawSeed = decryption(cipher, pin);
//     let hashRawSeed = hashing(rawSeed);
    
//     if(hashSeed === hashRawSeed){
//         return rawSeed;
//     }
//     return false;
// }

// export async function isCorrectPin(pin) {
//     if(!pin) throw new Error('Pin is required')
//     return Boolean(await exportSeed(pin));
// }

export async function exportSeed(pin, encryptedSeed, cipherPin) {
    if(!pin) throw new Error('Pin is required')

    let hashInsertedPin = hashing(pin);
    let hashPinInStorage = decryptPin(cipherPin)

    if(hashInsertedPin !== hashPinInStorage) throw new Error('Incorrect Pin');

    return decryptSeed(encryptedSeed);
}

function decryptPin(cipherPin) {
    if(!cipherPin) throw new Error('Cipher Pin is required')

    let uniqueId = getUniqueId();
    let hashPin = decryption(cipherPin, uniqueId);
    return hashPin;
}

export async function decryptSeed(cipher) {
    if(!cipher) throw new Error('Cipher Seed is required')

    let uniqueId = getUniqueId();
    let seed = decryption(cipher, uniqueId);
    return seed;
}