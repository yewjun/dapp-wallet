import bip39 from 'react-native-bip39';
import AddressDao from '../../dao/AddressDao';
import TransactionDao from "../../dao/TransactionDao";
import SqliteService from '../refactor/SqliteService';
import CoinDao from "./../../dao/CoinDao";
import WalletDao from "./../../dao/WalletDao";

const bitcoin = require("bitcoinjs-lib");
const hdkey = require("hdkey");
const events = require("events");

function getSeedHex(mnemonic) {
    if (bip39.validateMnemonic(mnemonic)) {
        return bip39.mnemonicToSeedHex(mnemonic);
    }
    else {
        throw new Error("Invalid mnemonic");
    }
}

class CryptoService {

    constructor(mnemonic) {
        this.mnemonic = mnemonic;
        this.seedHex = getSeedHex(mnemonic);
        this.isTestnet = global.isTestnet;
        this.masterNode = hdkey.fromMasterSeed(Buffer.from(this.seedHex, "hex"));
        console.log("MY MASTER NODE: ", this.masterNode)
        this.eventEmitter = new events.EventEmitter();
    }

    async _getLatestPath(pathPattern) {
        let addressDao = new AddressDao();
        let sql = `SELECT * FROM Addresses a WHERE a."path" LIKE "${pathPattern}%" AND a."network_id" = ${this.networkId} ORDER BY CAST(replace(replace(a."path", rtrim(a."path", "1234567890'"), ""), "'", "") as decimal) DESC LIMIT 1;`;
        let results = await addressDao.executeSql(sql);
        if (results.length) {
            let lastUsedPath = results.pop().path.split("/");
            let lastIndex = lastUsedPath.pop();
            lastIndex = lastIndex.substring(0, lastIndex.length - 1) * 1;
            return pathPattern + (lastIndex + 1) + "'";
        }
        return pathPattern + "0'";
    }

    async getTransactions(account = 0, coinId) {
        let transactionDao = new TransactionDao();
        let sql = `SELECT * FROM Transactions WHERE address_id IN (SELECT id FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%'") AND coin_id = ${coinId ? coinId : this.coinId} ORDER BY datetime`;
        return await transactionDao.executeSql(sql);
    }

    async getWallets(account = 0, coinId) {
        let walletDao = new WalletDao();
        let sql = `SELECT * FROM Wallets WHERE address_id IN (SELECT id FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%'") AND coin_id = ${coinId ? coinId : this.coinId}`;
        return await walletDao.executeSql(sql);
    }

    async getAddresses(account = 0, coinId) {
        let addressDao = new AddressDao();
        let sql = `SELECT * FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%'" AND id IN (SELECT address_id FROM Wallets WHERE coin_id = ${coinId ? coinId : this.coinId}) ORDER BY id DESC`;
        return await addressDao.executeSql(sql);
    }

    async getCoinsByNetwork() {
        let coinDao = new CoinDao();
        let sql = `SELECT * FROM Coins WHERE network_id = "${this.networkId}"`;
        return await coinDao.executeSql(sql);
    }

    once(event, listener) {
        this.eventEmitter.once(event, listener);
    }

    addEventListener(event, listener) {
        this.eventEmitter.addListener(event, listener);
    }

    removeEventListener(event, listener) {
        this.eventEmitter.removeListener(event, listener);
    }

    bootstrap() {
        return SqliteService.bootstrap();
    }

    getCoin() {
        let coinDao = new CoinDao();
        return coinDao.getAll();
    }

}

export default CryptoService;