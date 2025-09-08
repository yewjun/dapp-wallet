import CryptoService from './CryptoService';
import Address from "./../../models/refactor/Address";
import SmartBit from "./../../services/api/SmartBit";
import SoChain from "./../../services/api/SoChain";
import AddressDao from "./../../dao/AddressDao";
import Wallet from '../../models/refactor/Wallet';
import UnspentDao from '../../dao/UnspentDao';
import WalletDao from "../../dao/WalletDao";
import TransactionDao from "../../dao/TransactionDao";
import Transaction from '../../models/refactor/Transaction';
import { BtcWithdrawDTO } from "../../models/Bitcoin/refactor/WithdrawDTO";
import axios from "axios";
import Unspent from '../../models/refactor/Unspent';
import EventResponse from "../../models/refactor/EventResponse";

const bitcoin = require("bitcoinjs-lib");

function deriveAddressesAndPath(masterNode, start, end, protocol, coinType, account, chain, isTestnet) {
    let addresses = [];
    let addressesPath = {};
    while (start < end) {
        let path = `m/${protocol}/${coinType}/${account}'/${chain}/${start}'`;
        let hdNode = masterNode.derive(path);
        let pubkey = hdNode.publicKey;
        let bitcoinPayment = derivePaymentFromPublicKeyBuffer(pubkey, protocol, isTestnet);
        addresses.push(bitcoinPayment.address);
        addressesPath[bitcoinPayment.address] = path;
        start++;
    }
    return {
        addresses, addressesPath
    };
}

function derivePaymentFromPublicKeyBuffer(pubKeyBuffer, type, isTestnet) {
    let option = { pubkey: pubKeyBuffer };
    if (isTestnet) {
        option.network = bitcoin.networks.testnet;
    }
    switch (type) {
        case BitcoinService.SEGWIT:
            return bitcoin.payments.p2wpkh(option);
        case BitcoinService.LEGACY:
            return bitcoin.payments.p2pkh(option);
        case BitcoinService.BECH32:
            return bitcoin.payments.p2sh({ redeem: bitcoin.payments.p2wpkh(option) });
    }
}

async function insertAddressesToDatabase(address, path, balance, isInternal, coinId, networkId, addressDao) {
    console.log("Found BTC address " + address);
    let newAddress = new Address("", address, path, isInternal, "", networkId);
    await addressDao.add(newAddress);
    let sql = `INSERT INTO Wallets (address_id, coin_id, balance) SELECT id, ${coinId}, '${balance}' from Addresses WHERE address = '${address}'`;
    await addressDao.executeSql(sql);
}

async function insertUnspentsToDatabase(addressUnspents, unspentDao) {
    for (let address in addressUnspents) {
        for (let unspents of addressUnspents[address]) {
            let txid = unspents.txid;
            let vout = unspents.n;
            let balance = unspents.value_int;
            console.log("Found unspents for " + address + " txid: " + txid);
            let sql = `INSERT INTO Unspents (tx_id, vout, balance, wallet_id) SELECT '${txid}', ${vout}, ${balance}, (SELECT id from Wallets WHERE address_id = (SELECT id FROM Addresses WHERE address = '${address}'))`;
            await unspentDao.executeSql(sql);
        }
    }
}

async function insertTransactionToDatabase(transaction, address, transactionDao, coinId) {
    console.log("Found BTC transaction for " + address);
    let inputResult = transaction.inputs.find(i => i.addresses.find(addr => addr == address));
    let outputResult = transaction.outputs.find(i => i.addresses.find(addr => addr == address));
    if (inputResult) {
        let type = "Send";
        let amount = inputResult.value_int;
        let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) 
            SELECT '${transaction.txid}', '${amount}', '${type}', '${transaction.outputs[0].addresses[0]}', ${transaction.time}, ${coinId}, 
            Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
        await transactionDao.executeSql(sql);
    }
    if (outputResult) {
        let type = "Receive";
        let amount = outputResult.value_int;
        let sql = `INSERT INTO Transactions(tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id)
            SELECT '${transaction.txid}', '${amount}', '${type}', '${transaction.inputs[0].addresses[0]}', ${transaction.time}, ${coinId},
            Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
        await transactionDao.executeSql(sql);
    }

}

async function insertTransactionsToDatabase(addressesTransactions, transactionDao, coinId) {
    console.log('BTC TRx', addressesTransactions)
    for (let address in addressesTransactions) {
        for (let transaction of addressesTransactions[address]) {
            await insertTransactionToDatabase(transaction, address, transactionDao, coinId);
        }
    }
}

async function addTransactionsIfNotExists(addressesTransactions, transactionDao, coinId) {
    for (let address in addressesTransactions) {
        for (let transaction of addressesTransactions[address]) {
            let trx = new Transaction("", transaction.txid);
            let results = await transactionDao.andConditionalGet(trx);
            if (results.length == 0) {
                console.log("New transaction found", transaction.txid);
                await insertTransactionToDatabase(transaction, address, transactionDao, coinId);
            }
            else if (!results[0].datetime) {
                console.log("Pending transaction confirmed", transaction.txid);
                let sql = `UPDATE Transactions SET datetime = ${transaction.time} WHERE tx_id = "${transaction.txid}"`;
                await transactionDao.executeSql(sql);
            }
        }
    }
}

async function updateWalletsBalance(walletDao, account) {
    let sql = `SELECT TOTAL(balance) as total_balance, wallet_id FROM Unspents WHERE wallet_id IN(SELECT id FROM Wallets where address_id IN(SELECT id FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%'")) GROUP BY wallet_id`;
    let rows = await walletDao.executeSql(sql);
    for (let row of rows) {
        let wallet = new Wallet(row.wallet_id, undefined, undefined, row.total_balance);
        await walletDao.update(wallet);
    }
}

function gatherBalance(unspents, withdrawalAmount) {
    let gatheredBalance = 0;
    let toSpents = [];
    for (let i = 0; i < unspents.length && (gatheredBalance < withdrawalAmount || i < 10); i++) {
        gatheredBalance += unspents[i].balance;
        toSpents.push(unspents[i]);
    }
    console.log('g', gatheredBalance)
    console.log('w', withdrawalAmount)
    if (gatheredBalance < withdrawalAmount) {
        throw new Error("Insufficient balance");
    }
    return toSpents;
}

class BitcoinService extends CryptoService {

    static LEGACY = "44'";
    static SEGWIT = "84'";
    static BECH32 = "49'";
    static networkName = global.isTestnet ? "Bitcoin Testnet" : "Bitcoin";

    constructor(mnemonic) {
        super(mnemonic);
        this._smartBitApiService = new SmartBit(isTestnet);
        this._soChainApiService = new SoChain(isTestnet);
        this.COIN_TYPE = this.isTestnet ? "1'" : "0'";
        this.coinId = this.isTestnet ? 6 : 1;
        this.networkId = this.isTestnet ? 4 : 1;
        this._dataStorage = {
            raw: "",
            account: 0,
            unspents: []
        };
    }

    async create(account = 0) {
        let bipProtocols = [BitcoinService.LEGACY, BitcoinService.SEGWIT];
        try{
            for (let protocol of bipProtocols) {
                await this.generateAddress(protocol, account, "master", false);
            }
            this.eventEmitter.emit("import", new EventResponse(1, "", "Wallet successfully created"));
            return true;
        }catch(error) {
            console.error(error);
            this.eventEmitter.emit("import", new EventResponse(0, "", error.message));
            return false;
        }
    }

    async import(account = 0) {
        let bipProtocols = [BitcoinService.LEGACY, BitcoinService.SEGWIT];
        let chains = [0, 1];
        let addressDao = new AddressDao();
        let unspentDao = new UnspentDao();
        try {
            for (let protocol of bipProtocols) {
                let addressFound = false;
                console.log("Importing for BIP" + protocol + " " + BitcoinService.networkName);
                for (let chain of chains) {
                    console.log("Starting with chain " + chain);
                    let start = 0;
                    let end = 5;
                    // let end = 20;
                    while (start < end) {
                        let { addresses, addressesPath } = deriveAddressesAndPath(this.masterNode, start, end, protocol, this.COIN_TYPE, account, chain, this.isTestnet);
                        let addressesSummary = await this._smartBitApiService.getAddressesSummary(...addresses);
                        let addressWithUnspents = [];
                        if (Object.keys(addressesSummary).length) {
                            addressFound = true;
                            let addressesWithTransactions = [];
                            for (let address in addressesSummary) {
                                let { input_count, output_count, balance_int } = addressesSummary[address].total;
                                await insertAddressesToDatabase(address, addressesPath[address], balance_int, chain, this.coinId, this.networkId, addressDao);
                                if ((input_count - output_count) > 0) {
                                    addressWithUnspents.push(address);
                                }
                                addressesWithTransactions.push(address);
                            }
                            let addressesTransactions = await this._smartBitApiService.getAddressesTransactions(...addressesWithTransactions);
                            await insertTransactionsToDatabase(addressesTransactions, addressDao, this.coinId);
                            let addressUnspents = await this._smartBitApiService.getAddressesUnpent(...addressWithUnspents);
                            await insertUnspentsToDatabase(addressUnspents, unspentDao);
                            start = end;
                            end += 5;
                            // end += 20;
                        }
                        else {
                            start = end;
                        }
                    }
                }
                if (!addressFound) {
                    await this.generateAddress(protocol, account, "master", false);
                }
            }
            this.eventEmitter.emit("import", new EventResponse(1, "", "Wallet successfully imported"));
            return true;
        }
        catch (error) {
            console.error(error);
            this.eventEmitter.emit("import", new EventResponse(0, "", error.message));
            return false;
        }
    }

    async refresh(account = 0) {
        let addressDao = new AddressDao();
        let transactionDao = new TransactionDao();
        let unspentDao = new UnspentDao();
        let walletDao = new WalletDao();
        let sql = `SELECT * FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%' AND network_id = ${this.networkId}"`;
        try {
            let addresses = await addressDao.executeSql(sql);
            addresses = addresses.map(a => a.address);
            let addressesTransactions = await this._smartBitApiService.getAddressesTransactions(...addresses);
            await addTransactionsIfNotExists(addressesTransactions, transactionDao, this.coinId);
            let addressUnspents = await this._smartBitApiService.getAddressesUnpent(...addresses);
            await unspentDao.executeSql(`DELETE FROM Unspents WHERE wallet_id IN(SELECT id FROM Wallets where address_id IN(SELECT id FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%'" AND network_id = ${this.networkId}))`);
            await insertUnspentsToDatabase(addressUnspents, unspentDao);
            await updateWalletsBalance(walletDao, account);
            this.eventEmitter.emit("refresh", new EventResponse(1, "", "Wallet refresh successfully"));
            return;
        }
        catch (error) {
            console.error(error);
            this.eventEmitter.emit("refresh", new EventResponse(0, "", error.message));
            return false;
        }
    }

    async getUnspents(account = 0, coindId) {
        let unspentDao = new UnspentDao();
        let sql = `SELECT * FROM Unspents WHERE wallet_id IN(SELECT id FROM Wallets where address_id IN(SELECT id FROM Addresses WHERE path LIKE "m/%'/%'/${account}'/%/%'") AND coin_id = ${coindId}) ORDER BY balance DESC`;
        return await unspentDao.executeSql(sql);
    }

    async generateAddress(type, account = 0, label, isInternal) {
        if (type != BitcoinService.LEGACY && type != BitcoinService.SEGWIT && type != BitcoinService.BECH32) {
            throw new Error("Invalid bitcoin address type");
        }
        if (!(typeof isInternal === "boolean")) {
            throw new Error("Invalid isInternal, expected Boolean");
        }
        let unusedPath = await super._getLatestPath(`m/${type}/${this.COIN_TYPE}/${account}'/${isInternal * 1}/`);
        let hdNode = this.masterNode.derive(unusedPath);
        let pubkey = hdNode.publicKey;
        let bitcoinPayment = derivePaymentFromPublicKeyBuffer(pubkey, type, this.isTestnet);
        let address = new Address("", bitcoinPayment.address, unusedPath, isInternal * 1, label, this.networkId);
        let addressDao = new AddressDao();
        let walletDao = new WalletDao();
        await addressDao.add(address);
        let generatedAddress = await addressDao.andConditionalGet(address);
        generatedAddress = generatedAddress.pop();
        let wallet = new Wallet("", generatedAddress.id, this.coinId, 0);
        await walletDao.add(wallet);
        return address;
    }

    async _getSatoshiPerByte() {
        let url = this.isTestnet ? "https://api.blockcypher.com/v1/btc/test3" : "https://api.blockcypher.com/v1/btc/main";
        do {
            console.log("Getting satoshi per byte ...");
            var resp = await axios.get(url);
            return Number(resp.data.medium_fee_per_kb + "e-3");
        }
        while (resp.status != 200);
    }

    async _getInputPrerequisite(vins) {
        let trxs = await this._smartBitApiService.getTransactions(...vins.map(e => e.tx_id));
        return await this._convertTrxToInputs(trxs, vins);
    }

    _witnessRequired(scriptType) {
        switch (scriptType) {
            // case "multisig":
            // case "nonstandard":
            // case "nulldata":
            // case "witness_unknown":
            //     break;
            case "pubkey":
            case "pubkeyhash":
            case "scripthash":
                return false;
            case "witness_v0_keyhash":
            case "witness_v0_scripthash":
                return true;
            default:
                throw new Error("Unsupported script type " + scriptType);
        }
    }

    _redeemScriptRequired(scriptType) {
        switch (scriptType) {
            // case "multisig":
            // case "nonstandard":
            // case "nulldata":
            // case "witness_unknown":
            //     break;
            case "pubkey":
            case "pubkeyhash":
            case "witness_v0_keyhash":
                return false;
            case "scripthash":
            case "witness_v0_scripthash":
                return true;
            default:
                throw new Error("Unsupported script type " + scriptType);
        }
    }

    async _createInputFromTrxAndVin(trx, vin) {
        let addressDao = new AddressDao();
        let input = {};
        input.hash = vin.tx_id;
        input.index = vin.vout;
        input.type = trx.outputs[vin.vout].type;
        input.amount = trx.outputs[vin.vout].value_int;
        let sql = `SELECT Addresses.* FROM Addresses INNER JOIN Wallets ON Addresses.id = Wallets.address_id INNER JOIN Unspents ON Wallets.id = Unspents.wallet_id WHERE Unspents.id = ${vin.id}`;
        let addresses = await addressDao.executeSql(sql);
        // console.log(vin);
        let unspentBelongingAddress = addresses.shift();
        // console.log(unspentBelongingAddress);
        // console.log(unspentBelongingAddress.path);
        let addressNode = this.masterNode.derive(unspentBelongingAddress.path);
        // console.log("Public key", addressNode.publicKey.toString("hex"));
        // console.log("Private key", bip32.fromPrivateKey(addressNode.privateKey, addressNode.chainCode, bitcoin.networks.testnet).toWIF());
        // input.privateKey = addressNode.privateKey;
        input.privateKey = bitcoin.ECPair.fromPrivateKey(addressNode.privateKey);
        if (this._redeemScriptRequired(input.type)) {
            input.redeemScript = addressNode.redeemScript;
        }
        if (this._witnessRequired(input.type)) {
            input.witnessUtxo = {
                script: Buffer.from(trx.outputs[vin.vout].script_pub_key.hex, "hex"),
                value: trx.outputs[vin.vout].value_int,
            }
        }
        else {
            input.nonWitnessUtxo = Buffer.from((await this._soChainApiService.getRawTransactions(input.hash))[input.hash], "hex");
        }
        return input;
    }

    async _convertTrxToInputs(trxs, vins) {
        return await Promise.all(vins.map(async vin => {
            let trx = trxs[vin.tx_id];
            if (trx && vin.vout < trx.outputs.length) {
                return await this._createInputFromTrxAndVin(trx, vin);
            }
            else {
                throw new Error("Invalid transaction id or index provided");
            }
        }));
    }

    async withdraw() {
        const { raw, account, unspents } = this._dataStorage;
        if (raw) {
            let unspentDao = new UnspentDao();
            let txId = await this._smartBitApiService.broadcast(raw);
            for (let unspent of unspents) {
                let sql = `SELECT * FROM Wallets WHERE id = ${unspent.wallet_id}`;
                let rows = await unspentDao.executeSql(sql);
                let wallet = rows.pop();
                let updatedBalance = (wallet.balance * 1) - unspent.balance;
                sql = `UPDATE Wallets SET balance = '${updatedBalance}' WHERE id = ${unspent.wallet_id}`;
                await unspentDao.executeSql(sql);
                await unspentDao.delete(new Unspent(unspent.id));
            }
            this._dataStorage = {};
            return txId;
        }
        else {
            throw new Error("Please create withdrawal first");
        }
    }

    async createWithdrawal(withdrawDTO, account = 0, coinId) {

        if (!(withdrawDTO instanceof BtcWithdrawDTO)) {
            throw new Error("Invalid parameter passed. Expected BTC WithdrawDTO");
        }

        await this.refresh(account);
        let unspents = await this.getUnspents(account, coinId);
        let toSpents = gatherBalance(unspents, withdrawDTO.total);

        let totalBytes = 8;//Version + Locktime
        let totalAmount = 0;
        if (this.isTestnet) {
            var psbt = new bitcoin.Psbt({ network: bitcoin.networks.testnet });
        }
        else {
            var psbt = new bitcoin.Psbt();
        }

        console.log("Gathered Unspents", toSpents);
        let inputs = await this._getInputPrerequisite(toSpents);
        totalBytes += inputs.length.toString(16).length / 2; //Input count

        inputs.forEach(input => {
            const { hash, index, type, witnessUtxo, nonWitnessUtxo, amount } = input;
            totalAmount += amount;
            totalBytes += 44; //TXID, VOUT, Sequence
            if (this._witnessRequired(type)) {
                psbt.addInput({ hash, index, witnessUtxo });
                totalBytes += 110;
            }
            else {
                psbt.addInput({ hash, index, nonWitnessUtxo });
                totalBytes += 106;
            }
        });

        withdrawDTO.withdrawalAddresses.forEach(vout => {
            psbt.addOutput(vout)
        });

        psbt.txOutputs.forEach(out => {
            totalBytes += 8; //value
            let outputScriptByte = out.script.toString("hex").length / 2;
            totalBytes += outputScriptByte; //ScriptPubKey
            totalBytes += outputScriptByte.toString(16).length / 2; //ScriptPubKey size
        });

        //Change byte
        totalBytes += 32;

        let satoshiPerByte = await this._getSatoshiPerByte(this.isTestnet);
        let fee = totalBytes * satoshiPerByte;
        fee = Math.ceil(fee);
        let changeAmount = Number(totalAmount - withdrawDTO.total - fee);

        console.log("Change amount", changeAmount);
        console.log("Fee", fee);
        if (changeAmount < 0) {
            throw new Error("Insufficient balance");
        }

        let change = await this.generateAddress(BitcoinService.LEGACY, account, "change", true);
        psbt.addOutput({
            address: change.address,
            value: Number(changeAmount)
        });

        console.log("Trx byte", Math.floor(totalBytes));
        console.log("VIns", inputs);
        console.log("Vouts", psbt.txOutputs);

        inputs.forEach((input, i) => {
            if (input.redeemScript) {
                psbt.signInput(i, input.privateKey, input.redeemScript);
            }
            else {
                psbt.signInput(i, input.privateKey);
            }
            if (!psbt.validateSignaturesOfInput(i)) {
                throw new Error(`Unable to sign for transaction ${hash} vout ${index} `);
            }
        });
        psbt.finalizeAllInputs();
        this._dataStorage.raw = psbt.extractTransaction().toHex();
        this._dataStorage.account = account;
        this._dataStorage.unspents = toSpents;
        return {
            estimatedFee: fee
        };
    }

}

export default BitcoinService;