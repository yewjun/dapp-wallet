import bip39 from 'react-native-bip39';
import abi from '../constants/EthAbi';
import Web3 from 'web3'
import AddressNode from '../models/Ethereum/AddressNode';
import { AccountDiscover, AddressDiscover, PathDiscover, TokenDiscover } from '../models/Ethereum/AccountDiscover';
import EtherscanService from "../services/api/Etherscan";
import { address } from 'bitcoinjs-lib';

let hdkey = require('hdkey')
let ethUtil = require('ethereumjs-util')
let ethTransaction = require('ethereumjs-tx').Transaction;

let web3;

let ETH_ENDPOINT;

const MAX_ADDRESS_GAP_LIMIT = 100;
var COIN_TYPE;

function getSeedHex(mnemonic) {
    if (bip39.validateMnemonic(mnemonic)) {
        return bip39.mnemonicToSeedHex(mnemonic);
    }
    else {
        throw new Error("Invalid mnemonic");
    }
}

function sleep(seconds) {
    return new Promise(res => setTimeout(_ => res(), seconds * 1000));
}

async function _addSupportedToken(that, address) {
    if (that.erc20.find(e => e.address == address)) {
        throw new Error(address + " already supported !");
    }
    let smartContract = { address, abi: null, symbol: "", decimals: 0 };
    let byteCode = await web3.eth.getCode(address);
    if (byteCode == "0x") {
        throw new Error(address + " is not smart contract");
    }
    smartContract.abi = await that._etherScanService.getContractAbi(smartContract.address);
    let contract = new web3.eth.Contract(smartContract.abi, smartContract.address);
    let symbol = await contract.methods.symbol().call();
    let decimals = await contract.methods.decimals().call();
    smartContract.symbol = symbol;
    smartContract.decimals = decimals;
    that.erc20.push(smartContract);
    return smartContract;
}


async function _importToken(that, smartContract, recovered, account, internal, index, endIndex, addressGapLimit, indexToAddressMapping, coinBalance) {
    console.log(`Importing token for ${smartContract.symbol} (${internal ? "Internal" : "External"}) from ${index} - ${endIndex}`);
    let { addresses, addressPath } = await deriveAddressFrom(that, account, internal, index, endIndex, indexToAddressMapping);
    Object.assign(recovered, addresses.reduce((reduced, address, i) => {
        let addressDiscover = new AddressDiscover();
        addressDiscover.setPath(addressPath[i]);
        reduced[address] = addressDiscover;
        return reduced;
    }, {}));
    index = endIndex;
    let tokenTransactions = await getTokenTransactions([smartContract], ...addresses);
    let tokenTotal = getTokenTotalBalance(tokenTransactions);
    let total = smartContract.symbol in tokenTotal ? tokenTotal[smartContract.symbol] : 0;
    coinBalance[smartContract.symbol] += total;
    if (total > 0) {
        recoveredAddressAndErc20Mixin(recovered, tokenTransactions);
        return await _importToken(that, smartContract, recovered, account, internal, index, endIndex + addressGapLimit, addressGapLimit, indexToAddressMapping, coinBalance);
    }
    else {
        let pathDiscovery = buildPathDiscovery(index - 1, indexToAddressMapping, recovered);
        if (Object.keys(pathDiscovery.addresses).length == 0) {
            let defaultAddressNode = that.derive(account, internal, 0, true);
            addDefaultAddressIfEmpty(pathDiscovery, defaultAddressNode);
            pathDiscovery.firstUsablePath = incrementFirstUsablePath(pathDiscovery.firstUsablePath);
        }
        return pathDiscovery;
    }
}

class EthereumService {

    constructor(mnemonic, isTestnet = false) {
        this.inited = false;
        this.mnemonic = mnemonic;
        this.isTestnet = isTestnet;
        this.seedHex = getSeedHex(mnemonic);
        this.masterNode = hdkey.fromMasterSeed(Buffer.from(this.seedHex, "hex"));
        this._etherScanService = new EtherscanService(isTestnet);
        if (this.isTestnet) {
            COIN_TYPE = "1";
            ETH_ENDPOINT = "wss://ropsten.infura.io/ws/v3/49f93f58009542de8f19995e8728bb10";
        }
        else {
            COIN_TYPE = "60";
            ETH_ENDPOINT = "wss://mainnet.infura.io/ws/v3/49f93f58009542de8f19995e8728bb10";
        }
        //this.erc20 = [{ address: "0x101848D5C5bBca18E6b4431eEdF6B95E9ADF82FA", abi: null, symbol: "", decimals: 0 }];
        this.erc20 = [];
        web3 = new Web3(new Web3.providers.WebsocketProvider(ETH_ENDPOINT));
    }

    async importToken(smartContract, accountIndex, addressGapLimit = 20) {
        if (!this.inited) {
            throw new Error("You must init the service before import token");
        }
        if (smartContract) {
            smartContract = await _addSupportedToken(this, smartContract);
        }
        let accountDiscover = new AccountDiscover();
        let coinBalance = { [smartContract.symbol]: 0 };
        let external = await _importToken(this, smartContract, {}, accountIndex, 0, 0, addressGapLimit, addressGapLimit, {}, coinBalance);
        console.log("external", external);
        let internal = await _importToken(this, smartContract, {}, accountIndex, 1, 0, addressGapLimit, addressGapLimit, {}, coinBalance);
        console.log("internal", internal);
        accountDiscover.INTERNAL = internal;
        accountDiscover.EXTERNAL = external;
        accountDiscover.balances = coinBalance;
        return accountDiscover;
    }

    async init(smartContracts = []) {
        const usdtSmartContract = this.isTestnet ? "0x101848D5C5bBca18E6b4431eEdF6B95E9ADF82FA" : "0xdAC17F958D2ee523a2206206994597C13D831ec7";
        await _addSupportedToken(this, usdtSmartContract);
        for (let sc of smartContracts) {
            await _addSupportedToken(this, sc);
        }
        this.inited = true;
    }

    _derive(path) {
        let harden = path[path.length - 1] == "'";
        path = path.replace(/'/g, "");
        path = path.split("/").splice(3);
        path.push(harden);
        return this.derive(...path);
    }

    derive(account, internal, index, harden) {
        let path = `m/44'/${COIN_TYPE}'/${account}'/${internal}/${index + (harden ? "'" : "")}`;
        let hdNode = this.masterNode.derive(path);
        let privateKey = hdNode.privateKey;
        let publicKey = ethUtil.privateToPublic(privateKey);
        let address = ethUtil.toChecksumAddress(ethUtil.privateToAddress(privateKey).toString("hex"));
        return new AddressNode(publicKey, privateKey, address, path);
    }

    async recover(account = 0, addressGapLimit = 20) {
        if (!this.inited) {
            throw new Error("Init function must be executed before calling recover");
        }
        if (addressGapLimit > MAX_ADDRESS_GAP_LIMIT) {
            throw new Error(`Maximum address gap limit (${MAX_ADDRESS_GAP_LIMIT})`);
        }
        let coinBalance = {
            "ETH": 0
        };
        let accountDiscover = new AccountDiscover();
        accountDiscover.EXTERNAL = await _recover(this, {}, account, 0, 0, addressGapLimit, addressGapLimit, {}, coinBalance);
        accountDiscover.INTERNAL = await _recover(this, {}, account, 1, 0, addressGapLimit, addressGapLimit, {}, coinBalance);
        accountDiscover.balances = coinBalance;
        console.log(accountDiscover);
        return accountDiscover;
    }

}

async function getTokenTransactions(erc20s, ...addresses) {
    let latestBlockNumber = await web3.eth.getBlockNumber();
    let fromBlock = latestBlockNumber >> 1;
    let toBlock = "latest";
    let addressErc20Transactions = {};
    for (let erc20 of erc20s) {
        let contract = new web3.eth.Contract(erc20.abi, erc20.address);
        let erc20Withdraws = await contract.getPastEvents("Transfer", {
            filter: { from: addresses },
            fromBlock, toBlock
        });
        await sleep(0.5);
        let erc20Deposits = await contract.getPastEvents("Transfer", {
            filter: { to: addresses },
            fromBlock, toBlock
        })
        await sleep(0.5);
        mixinAddressErc20DepositAndWithdraw(addressErc20Transactions, erc20Withdraws, erc20.symbol, erc20.decimals, false);
        mixinAddressErc20DepositAndWithdraw(addressErc20Transactions, erc20Deposits, erc20.symbol, erc20.decimals, true);
        await mixinAddressErc20Balance(addressErc20Transactions, contract, erc20.symbol, erc20.decimals);
    }
    /*
    {
        "0x123....": {
            WEENUS: {
                balance: 0,
                transactions: [
                    {
                        blockNumber: 1234567,
                        transactionHash: "0x9172563182826161",
                        from: "0x123123123",
                        to: "0X918238281",
                        amount: "0.0001",
                        type: "Deposit"
                    },...
                ];
            }
        }
    }
    */
    return addressErc20Transactions;
}

async function mixinAddressErc20Balance(obj, web3Contract, symbol, decimals) {
    for (let address of Object.keys(obj)) {
        if (symbol in obj[address]) {
            let balance = await web3Contract.methods.balanceOf(address).call();
            obj[address][symbol].balance = Number(balance + `e-${decimals}`);
        }
    }
}

function mixinAddressErc20DepositAndWithdraw(obj, events, symbol, decimal, isDeposit) {
    for (let event of events) {
        const { returnValues, transactionHash, blockNumber } = event;
        const { from, to, tokens } = returnValues;
        let key = isDeposit ? to : from;
        if (!(key in obj)) {
            obj[key] = {};
        }
        if (!(symbol in obj[key])) {
            obj[key][symbol] = {
                balance: 0,
                transactions: []
            };
        }
        obj[key][symbol].transactions.push({
            blockNumber, transactionHash, from, to, amount: Number(tokens + `e-${decimal}`), type: isDeposit ? "Deposit" : "Withdraw"
        });
    }
}

async function deriveAddressFrom(that, account, internal, from, to, indexToAddressMapping) {
    let addresses = [];
    let addressPath = [];
    while (from < to) {
        let addressNode = that.derive(account, internal, from, true);
        addresses.push(addressNode.address);
        addressPath.push(addressNode.path);
        indexToAddressMapping[from] = { address: addressNode.address, path: addressNode.path };
        from++;
    }
    return {
        addresses, addressPath
    }
}

function getEthTotalBalance(addressWithEthTransactions) {
    return Object.keys(addressWithEthTransactions).reduce((acc, key) => acc + addressWithEthTransactions[key].balance, 0);
}

function getTokenTotalBalance(addressWithTokenTransactions) {
    return Object.keys(addressWithTokenTransactions).reduce((acc, address) => {
        for (let token in addressWithTokenTransactions[address]) {
            if (!(token in acc)) {
                acc[token] = 0;
            }
            acc[token] += addressWithTokenTransactions[address][token].balance;
        }
        return acc;
    }, {});
}

function updateCoinAndTokenTotalBalance(balance, coinBalance, symbol = "ETH") {
    if (!(symbol in coinBalance)) {
        coinBalance[symbol] = 0;
    }
    coinBalance[symbol] += balance;
}

async function _recover(that, recovered, account, internal, index, endIndex, addressGapLimit, indexToAddressMapping = {}, coinBalance) {
    console.log("recovering");
    console.log(coinBalance);
    let { addresses, addressPath } = await deriveAddressFrom(that, account, internal, index, endIndex, indexToAddressMapping);
    index = endIndex;
    let addressesTransactions = await that._etherScanService.getAddressesTransactions(...addresses);
    let tokenTransactions = await getTokenTransactions(that.erc20, ...addresses);
    let total = getEthTotalBalance(addressesTransactions);
    updateCoinAndTokenTotalBalance(total, coinBalance);
    let tokenTotal = getTokenTotalBalance(tokenTransactions);
    for (let token in tokenTotal) {
        let tokenTotalBalance = tokenTotal[token];
        updateCoinAndTokenTotalBalance(tokenTotal[token], coinBalance, token);
        total += tokenTotalBalance;
    }
    if (total > 0) {
        newAndRecoveredAddressMixin(recovered, addressesTransactions, addressPath);
        recoveredAddressAndErc20Mixin(recovered, tokenTransactions);
        return await _recover(that, recovered, account, internal, index, endIndex + addressGapLimit, addressGapLimit, indexToAddressMapping, coinBalance);
    }
    else {
        let pathDiscovery = buildPathDiscovery(index - 1, indexToAddressMapping, recovered);
        if (Object.keys(pathDiscovery.addresses).length == 0) {
            let defaultAddressNode = that.derive(account, internal, 0, true);
            addDefaultAddressIfEmpty(pathDiscovery, defaultAddressNode);
            pathDiscovery.firstUsablePath = incrementFirstUsablePath(pathDiscovery.firstUsablePath);
        }
        return pathDiscovery;
    }
}

function incrementFirstUsablePath(path) {
    let _path = path.split("/");
    let lastIndex = _path.pop().split("");
    let index = lastIndex.shift();
    let isHarden = lastIndex.shift();
    index *= 1;
    index++;
    if (isHarden) {
        index += isHarden;
    }
    _path.push(index);
    return _path.join("/");
}

function addDefaultAddressIfEmpty(pathDiscovery, defaultAddressNode) {
    let addressDiscover = new AddressDiscover();
    addressDiscover.setPath(defaultAddressNode.path);
    pathDiscovery.addresses[defaultAddressNode.address] = addressDiscover;
}

function buildPathDiscovery(lastScannedIndex, indexToAddressMapping, recovered) {
    let pathDiscover = new PathDiscover();
    let firstUsablePathFound = false;
    let lastCheckedPath;
    while (lastScannedIndex >= 0) {
        let { address, path } = indexToAddressMapping[lastScannedIndex];
        if (!firstUsablePathFound) {
            if (recovered[address]) {
                if (!recovered[address].transactions.length && !Object.keys(recovered[address].tokens).reduce((acc, symbol) => acc + recovered[address].tokens[symbol].transactions.length, 0)) {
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
    pathDiscover.firstUsablePath = lastCheckedPath;
    pathDiscover.addresses = recovered;
    return pathDiscover;
}

function recoveredAddressAndErc20Mixin(recovered, tokenTransactions) {
    for (let address in tokenTransactions) {
        Object.assign(recovered[address].tokens, tokenTransactions[address]);
    }
}

function newAndRecoveredAddressMixin(recovered, addresses, addressPath) {
    Object.assign(recovered, Object.keys(addresses).reduce((reduced, key, i) => {
        const { transactions, balance } = addresses[key];
        const path = addressPath[i];
        let addressDiscover = new AddressDiscover();
        addressDiscover.setBalance(balance);
        addressDiscover.setTransactions(transactions);
        addressDiscover.setPath(path);
        reduced[key] = addressDiscover;
        return reduced;
    }, {}));
}

async function checkBalance(address) {
    let balance = await web3.eth.getBalance(address);
    return balance;
}

async function buildTransaction(receiver, amounts, smart_contract = "") {
    var builder = {}

    if (smart_contract == "") {
        builder = {
            to: receiver,  // the target address or ENS name
            gasPrice: await web3.eth.getGasPrice(),        // the price (in wei) per unit of gas,1000000000 = 1Gwei,1000000000000 = 1Twei,1000000000000000=1000Twei,1000000000000000
            gas: '210000',
            data: "0x",         // extra data for the transaction, or input for call
            value: web3.utils.toWei(String(amounts), 'ether'),           // the amount (in wei) this transaction is sending
            chainId: 3
        };
    } else {
        const contract = new web3.eth.Contract(smart_contract)
        builder = {
            to: smart_contract,  // the target address or ENS name
            gasPrice: await web3.eth.getGasPrice(),        // the price (in wei) per unit of gas,1000000000 = 1Gwei,1000000000000 = 1Twei,1000000000000000=1000Twei,1000000000000000
            gas: '210000',
            data: contract.methods.transfer(receiver, web3.utils.toWei(amounts, 'ether')).encodeABI(),         // extra data for the transaction, or input for call
            value: '0x',           // the amount (in wei) this transaction is sending
            chainId: 3
        };
    }

    return builder;
}

async function signature(builder, keySet) {
    return new Promise((resolve, reject) => {
        web3.eth.accounts.signTransaction(builder, "0x" + keySet.privateKey.toString('hex'), function (err, hash) {
            if (err) reject(err);
            resolve(hash);
        })
    })
}

async function broadcast(hash) {
    return new Promise((resolve, reject) => {
        web3.eth.sendSignedTransaction(hash.rawTransaction, function (err, result) {
            if (err) reject(err);
            // var x = JSON.stringify(err.message)
            // x = (err.message).slice(15,err.message.length)
            resolve(result);
        })
    })

}

async function withdraw(mnemonic, receiver, amounts, smart_contract = "") {
    const seed = await bip39.mnemonicToSeed(mnemonic); //creates seed buffer
    const rootkey = hdkey.fromMasterSeed(Buffer.from(seed, 'hex'))
    const derivepathkey = rootkey.derive("m/44'/1'/0'/0/0'"); //line 1
    var keySet = hdkey.fromExtendedKey(derivepathkey.privateExtendedKey)
    // console.log("aaaa" ,derivepathkey.publicKey.toString("hex"));

    var childpr = ("0x" + keySet.privateKey.toString('hex'))
    var childpu = Buffer.from(keySet.publicKey)

    // console.log("aaaa", childpu.toString("hex"));
    const pubKey = ethUtil.privateToPublic(childpr);
    // console.log(Buffer.from(pubKey).toString("hex"));
    const addr = ethUtil.publicToAddress(pubKey).toString('hex');
    const address = ethUtil.toChecksumAddress(addr);
    let balance = await checkBalance(address)
    if (amounts > balance) {
        throw new Error('insufficient amount')
    }
    let buildTrans = await buildTransaction(receiver, amounts, smart_contract)
    let signTransaction = await signature(buildTrans, keySet)
    let broadCast = await broadcast(signTransaction)
    return broadCast
}


async function a() {
    let t = await withdraw('basket monster predict video dignity junk wheel brown exit inner area hard monkey scheme hello', '0xfEb9257748586DBC4609F6Bd6EB43C750cC412c6', 0.01)
    console.log('eth txid', t)
}

export default EthereumService;