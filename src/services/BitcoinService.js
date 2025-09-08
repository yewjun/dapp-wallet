import bip39 from 'react-native-bip39';
import {SEGWIT, LEGACY, BECH32} from '../constants/Constants';

const AddressNode = require("../models/Bitcoin/AddressNode");
const { AccountDiscover, AddressDiscover, PathDiscover } = require('../models/Bitcoin/AccountDiscover');
const bitcoin = require("bitcoinjs-lib");
const hdkey = require("hdkey");
const SmartBit = require("./api/SmartBit");
const SoChain = require("./api/SoChain");
const { WithdrawDTO, VIn, VOut } = require("../models/Bitcoin/WithdrawDTO");
const axios = require("axios");

const MAX_ADDRESS_GAP_LIMIT = 100;
const STEP_BACK_SECONDS = 0.25;
var COIN_TYPE;

function getSeedHex(mnemonic) {
    if (bip39.validateMnemonic(mnemonic)) {
        return bip39.mnemonicToSeedHex(mnemonic);
    }
    else {
        throw new Error("Invalid mnemonic");
    }
}

function init(isTestnet) {
    if (isTestnet) {
        COIN_TYPE = "1";
    }
    else {
        COIN_TYPE = "0";
    }
}

function derivePaymentFromPublicKey(format, pubkey, isTestnet) {
    let option = {
        pubkey
    };
    if (isTestnet) {
        option.network = bitcoin.networks.testnet;
    }
    switch (format) {
        case BitcoinService[SEGWIT]:
            return bitcoin.payments.p2wpkh(option);
        case BitcoinService[LEGACY]:
            return bitcoin.payments.p2pkh(option);
        case BitcoinService[BECH32]:
            return bitcoin.payments.p2sh({ redeem: bitcoin.payments.p2wpkh(option) });
        default:
            throw new Error("Unsupported bitcoin address type");
    }
}

function witnessRequired(scriptType) {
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

function redeemScriptRequired(scriptType) {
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

async function createInputFromTrxAndVin(that, trx, vin) {
    let input = {};
    input.hash = vin.transactionId;
    input.index = vin.index;
    input.type = trx.outputs[vin.index].type;
    input.amount = trx.outputs[vin.index].value_int;
    let addressNode = that._derive(vin.path);
    input.privateKey = addressNode.privateKey;
    if (redeemScriptRequired(input.type)) {
        input.redeemScript = addressNode.redeemScript;
    }
    if (witnessRequired(input.type)) {
        input.witnessUtxo = {
            script: Buffer.from(trx.outputs[vin.index].script_pub_key.hex, "hex"),
            value: trx.outputs[vin.index].value_int,
        }
    }
    else {
        input.nonWitnessUtxo = Buffer.from((await that.getRawTransactions(input.hash))[input.hash], "hex");
    }
    return input;
}

async function convertTrxToInputs(that, trxs, vins) {
    return await Promise.all(vins.map(async vin => {
        let trx = trxs[vin.transactionId];
        if (trx && vin.index < trx.outputs.length) {
            return await createInputFromTrxAndVin(that, trx, vin);
        }
        else {
            throw new Error("Invalid transaction id or index provided");
        }
    }));
}

async function getInputPrerequisite(that, vins) {
    let trxs = await that.getTransactions(...vins.map(e => e.transactionId));
    return await convertTrxToInputs(that, trxs, vins);
}

async function getSatoshiPerByte(isTestnet) {
    let url = isTestnet ? "https://api.blockcypher.com/v1/btc/test3" : "https://api.blockcypher.com/v1/btc/main";
    do {
        let resp = await axios.get(url);
        return Number(resp.data.medium_fee_per_kb + "e-3");
    }
    while (resp.status != 200);
}

function nextPathIndex(path) {
    let arrPath = path.split("/");
    var lastIndex = arrPath.pop().split('');
    lastIndex[0] = parseInt(lastIndex[0]) + 1;
    arrPath.push(lastIndex.join(''));
    return arrPath.join('/');
}

class BitcoinService {

    static SEGWIT = SEGWIT;
    static LEGACY = LEGACY;
    static BECH32 = BECH32;

    constructor(mnemonic, isTestnet = false) {
        init(isTestnet);
        this.mnemonic = mnemonic;
        this.isTestnet = isTestnet;
        this.seedHex = getSeedHex(mnemonic);
        this.masterNode = hdkey.fromMasterSeed(Buffer.from(this.seedHex, "hex"));
        this.ADDRESS_FORMAT = {
            [SEGWIT]: "84", [LEGACY]: "44", [BECH32]: "49"
        }
        this._smartBitApiService = new SmartBit(isTestnet);
        this._soChainApiService = new SoChain(isTestnet);
        this.allAddrsDetails = {};
    }

    async getAddressesUnspent(...addresses) {
        return await this._smartBitApiService.getAddressesUnpent(...addresses);
    }

    async broadcast(transactionHex) {
        return await this._smartBitApiService.broadcast(transactionHex);
    }

    async getAddressesSummary(...addresses) {
        return await this._smartBitApiService.getAddressesSummary(...addresses);
    }

    async getAddressesTransactions(...addresses) {
        return await this._smartBitApiService.getAddressesTransactions(...addresses);
    }

    async getTransactions(...transactionId) {
        return await this._smartBitApiService.getTransactions(...transactionId);
    }

    async getRawTransactions(...transactionId) {
        return await this._soChainApiService.getRawTransactions(...transactionId);
    }

    async withdraw(withdrawDTO) {
        if (!withdrawDTO instanceof WithdrawDTO) {
            throw new Error("Invalid parameter passed. Expected WithdrawDTO");
        }

        if (withdrawDTO.VIns.length == 0) {
            throw new Error("VIns required");
        }
        if (withdrawDTO.VOuts.length == 0) {
            throw new Error("VOuts required");
        }

        let totalBytes = 8;//Version + Locktime
        let totalAmount = 0;
        if (this.isTestnet) {
            var psbt = new bitcoin.Psbt({ network: bitcoin.networks.testnet });
        }
        else {
            var psbt = new bitcoin.Psbt();
        }

        let inputs = await getInputPrerequisite(this, withdrawDTO.VIns);
        totalBytes += inputs.length.toString(16).length / 2; //Input count

        inputs.forEach(input => {
            const { hash, index, type, witnessUtxo, nonWitnessUtxo, amount } = input;
            totalAmount += amount;
            totalBytes += 44; //TXID, VOUT, Sequence
            if (witnessRequired(type)) {
                psbt.addInput({ hash, index, witnessUtxo });
                totalBytes += 110;
            }
            else {
                psbt.addInput({ hash, index, nonWitnessUtxo });
                totalBytes += 106;
            }
        });

        withdrawDTO.VOuts.forEach((vout) => {
            psbt.addOutput(vout);
        });


        psbt.txOutputs.forEach(out => {
            totalBytes += 8; //value
            let outputScriptByte = out.script.toString("hex").length / 2;
            totalBytes += outputScriptByte; //ScriptPubKey
            totalBytes += outputScriptByte.toString(16).length / 2; //ScriptPubKey size
        });

        //Change byte
        totalBytes += 32;

        let satoshiPerByte = await getSatoshiPerByte(this.isTestnet);
        let fee = totalBytes * satoshiPerByte;
        let changeAmount = Number(Math.floor(totalAmount - fee));

        console.log(changeAmount);
        console.log(fee);
        if (changeAmount < 0) {
            throw new Error("Insufficient balance");
        }

        psbt.addOutput({
            address: withdrawDTO.changeAddress,
            value: Number(Math.floor(totalAmount - fee))
        });
        console.log(Math.floor(totalBytes));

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
        return await this.broadcast(psbt.extractTransaction().toHex());
    }

    _derive(path) {
        let harden = path[path.length - 1] == "'";
        path = path.replace(/'/g, "");
        path = path.split("/").splice(1);
        switch (path.shift()) {
            case "44":
                var format = BitcoinService[LEGACY];
                break;
            case "84":
                var format = BitcoinService[SEGWIT];
                break;
            case "49":
                var format = BitcoinService[BECH32];
                break;
        }
        path.shift();
        path.push(harden);
        return this.derive(format, ...path);
    }

    derive(format, account, internal, index, harden) {
        if (format in this.ADDRESS_FORMAT) {
            let BIP = this.ADDRESS_FORMAT[format];
            let path = `m/${BIP}'/${COIN_TYPE}'/${account}'/${internal}/${index + (harden ? "'" : "")}`;
            let hdNode = this.masterNode.derive(path);
            let publicKeyBuffer = hdNode.publicKey;
            let publicKey = publicKeyBuffer.toString("hex");
            let privateKey = bitcoin.ECPair.fromPrivateKey(hdNode.privateKey);
            let privateKeyWIF = privateKey.toWIF();
            const { address, redeem } = derivePaymentFromPublicKey(format, publicKeyBuffer, this.isTestnet);
            return new AddressNode(publicKey, privateKey, privateKeyWIF, redeem ? redeem.output : undefined, address, path);
        }
        else {
            throw new Error("Unsupported address format");
        }
    }

    async recover(account = 0, addressGapLimit = 20) {
        if (addressGapLimit > MAX_ADDRESS_GAP_LIMIT) {
            throw new Error(`Maximum address gap limit (${MAX_ADDRESS_GAP_LIMIT})`);
        }
        let accountDiscover = new AccountDiscover();

        for (let format in this.ADDRESS_FORMAT) {
            let externalChain = await _recover(this, {}, format, account, 0, 0, addressGapLimit, addressGapLimit);
            let internalChain = await _recover(this, {}, format, account, 1, 0, addressGapLimit, addressGapLimit);
            accountDiscover[format].EXTERNAL = externalChain;
            accountDiscover[format].INTERNAL = internalChain;
        }
        return accountDiscover;
    }

    async generate(accPath) {
        this.allAddrsDetails = {};
        let addresses = [];
        let accountDiscover = new AccountDiscover();

        for (let format in this.ADDRESS_FORMAT) {
            const TYPE = [0, 1];
            let allPath = [];
            for (let type in TYPE) {
                let addressDiscover = new AddressDiscover();
                let pathDiscover = new PathDiscover();

                let addr = this.derive(format, accPath, type, 0, true);
                addressDiscover.path = addr.path;
                let address = addr.address;
                this.allAddrsDetails = { ...this.allAddrsDetails, [address]: addressDiscover };
                addresses.push(address);

                pathDiscover.addresses.push({label: 'No Label', address});
                pathDiscover.firstUsablePath = nextPathIndex(addr.path);
                allPath[type] = pathDiscover;
            }

            accountDiscover[format].EXTERNAL = allPath[0];
            accountDiscover[format].INTERNAL = allPath[1];
        }
        return accountDiscover;
    }

    async generateRemaining(account, accPath) {
        let addressDiscover = new AddressDiscover();
        const TYPE = {
            EXTERNAL: 0,
            INTERNAL: 1
        };
        for (let format of Object.keys(account)) {
            for (let type of Object.keys(account[format])) {
                let currentAccount = account[format][type];
                if(!currentAccount.addresses.length){
                    let addr = this.derive(format, accPath, TYPE[type], 0, true);
                    let address = addr.address;
                    addressDiscover.path = addr.path;
                    
                    currentAccount.addresses.push({label: 'No Label', address})
                    currentAccount.firstUsablePath = nextPathIndex(addr.path);
                    this.allAddrsDetails = {...this.allAddrsDetails, [address]: addressDiscover};
                }
                account[format][type] = currentAccount;
            }
        }
        return account;
    }

    async addNewAddress(newAddr, label, account, details, format, type) {
        let currentAccount = account[format][type];
        let address = newAddr.address;
        currentAccount.addresses.push({label, address})
        currentAccount.firstUsablePath = nextPathIndex(newAddr.path);

        let addressDiscover = new AddressDiscover();
        addressDiscover.path = newAddr.path;
        details = {...details, [address]: addressDiscover};

        account[format][type] = currentAccount
        return {account, details};
    }
}

function sleep(seconds) {
    return new Promise(res => setTimeout(_ => res(), seconds * 1000));
}

async function _recover(that, recovered, format, account, internal, index, endIndex, addressGapLimit, indexToAddressMapping = {}) {
    let addresses = [];
    let addressPath = [];
    while (index < endIndex) {
        let addressNode = that.derive(format, account, internal, index, true);
        addresses.push(addressNode.address);
        addressPath.push(addressNode.path);
        indexToAddressMapping[index] = { address: addressNode.address, path: addressNode.path };
        index++;
    }
    let addressesSummary = await that.getAddressesSummary(...addresses);
    if (Object.keys(addressesSummary).length) { //Still have address with transactions
        newAndRecoverdAddressMixin(recovered, addresses, addressPath);
        await getRecoveredAddressUnspent(that, recovered, addressesSummary);
        await getRecoveredAddressTrxs(that, recovered, addresses);
        return await _recover(that, recovered, format, account, internal, index, endIndex + addressGapLimit, addressGapLimit, indexToAddressMapping);
    }
    else {
        return buildPathDiscovery(that, index - 1, indexToAddressMapping, recovered);
    }
}

function buildPathDiscovery(that, lastScannedIndex, indexToAddressMapping, recovered) {
    let pathDiscover = new PathDiscover();
    let firstUsablePathFound = false;
    let lastCheckedPath;
    let addrsOnly = [];
    while (lastScannedIndex >= 0) {
        let { address, path } = indexToAddressMapping[lastScannedIndex];
        if (!firstUsablePathFound) {
            if (recovered[address]) {
                if (!recovered[address].transactions.length) {
                    delete recovered[address];
                    lastCheckedPath = path;
                }
                else {
                    firstUsablePathFound = true;
                }
            }
            else {
                lastCheckedPath = path;
            }
        }
        pathDiscover.pathChecked.unshift(path);
        lastScannedIndex--;
    }
    for(var addr in recovered){
        addrsOnly.push({label: 'No Label', address: addr});
    }
    that.allAddrsDetails = { ...that.allAddrsDetails, ...recovered };
    console.log("All Address Detail: ", that.allAddrsDetails);
    pathDiscover.firstUsablePath = lastCheckedPath;
    pathDiscover.addresses = addrsOnly;
    return pathDiscover;
}

async function getRecoveredAddressUnspent(that, recovered, addressesSummary) {
    let addressesWithUnspent = [];
    for (let address in addressesSummary) {
        let { input_count, output_count } = addressesSummary[address].total;
        let hasUnspent = (input_count - output_count) > 0;
        if (hasUnspent) {
            addressesWithUnspent.push(address);
        }
    }
    await sleep(STEP_BACK_SECONDS);
    let addressWithUnspentDetails = await that.getAddressesUnspent(...addressesWithUnspent);
    for (let address in addressWithUnspentDetails) {
        recovered[address].unspent = addressWithUnspentDetails[address];
    }
}

async function getRecoveredAddressTrxs(that, recovered, addresses) {
    await sleep(STEP_BACK_SECONDS);
    let addressTransactions = await that.getAddressesTransactions(...addresses);
    for (let address in addressTransactions) {
        // determine transaction whether is send or receive
        for(let index in addressTransactions[address]){
            let isSend = false;
            addressTransactions[address][index].inputs.filter(data => {
                if(data.addresses[0] === address){
                    isSend = true;
                    return;
                }
            })
            addressTransactions[address][index].action = isSend ? 'Send' : 'Receive';
        }

        recovered[address].transactions = addressTransactions[address];
    }
}

function newAndRecoverdAddressMixin(recovered, addresses, addressPath) {
    Object.assign(recovered, addresses.reduce((reduced, address, i) => {
        let addressDiscover = new AddressDiscover();
        addressDiscover.path = addressPath[i];
        reduced[address] = addressDiscover;
        return reduced;
    }, {}));
    // return recovered;
}

export default BitcoinService;