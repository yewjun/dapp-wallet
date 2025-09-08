import Web3 from "web3";
import CryptoService from "./CryptoService";
import EtherscanService from '../api/Etherscan';

import AddressDao from '../../dao/AddressDao';
import TransactionDao from '../../dao/TransactionDao';
import CoinDao from "../../dao/CoinDao";
import Address from "../../models/refactor/Address";
import WalletDao from "../../dao/WalletDao";
import Coin from "../../models/refactor/Coin";
import Wallet from "../../models/refactor/Wallet";
import Transaction from "../../models/refactor/Transaction";
import EventResponse from "../../models/refactor/EventResponse";
import { symbol } from "prop-types";

const axios = require("axios");
const BigNumber = require("bignumber.js");
const { EthWithdrawDTO } = require("./../../models/Ethereum/refactor/WithdrawDTO");
let ethUtil = require('ethereumjs-util');
const Tx = require('ethereumjs-tx').Transaction;

function surpressUniqueConstraintError(error) {
    if (!error.message.toUpperCase().includes("SQLITE_CONSTRAINT_UNIQUE")) {
        throw (error);
    }
    else {
        console.log("Error surpressed", error);
    }
}

function deriveAddressesAndPath(masterNode, start, end, coinType, account, chain) {
    let addresses = [];
    let addressesPath = {};
    while (start < end) {
        let path = `m/44'/${coinType}/${account}'/${chain}/${start}'`;
        let hdNode = masterNode.derive(path);
        let privateKey = hdNode.privateKey;
        let address = ethUtil.toChecksumAddress(ethUtil.privateToAddress(privateKey).toString("hex"));
        addresses.push(address);
        addressesPath[address] = path;
        start++;
    }
    return {
        addresses, addressesPath
    }
}

async function insertAddressesToDatabase(addresses, paths, isInternal, networkId, addressDao) {
    for (let address of addresses) {
        await addressDao.add(new Address(null, address, paths[address], isInternal, "", networkId))
    }
}

async function insertAddressesAndWalletsIfNotExists(addresses, paths, isInternal, networkId, addressDao, walletsToAdd) {
    for (let address of addresses) {
        let rows = await addressDao.executeSql(`SELECT * FROM Addresses WHERE address = "${address}" AND network_id = ${networkId} AND type = ${isInternal}`);
        if (rows.length == 0) {
            console.log(`Address ${address} doesn't exists, adding new address`);
            await addressDao.add(new Address(null, address, paths[address], isInternal, "", networkId));
            for (let token of walletsToAdd) {
                console.log(`Address ${address} doens't have wallet for ${token.symbol}, adding new wallet`);
                let sql = `INSERT INTO Wallets(address_id, coin_id, balance) SELECT id, ${token.id}, "0" FROM Addresses WHERE address = "${address}"`;
                await addressDao.executeSql(sql);
            }
        }
        else {
            console.log(`Address ${address} exists`);
        }
    }
}

async function insertTokenTransactionsToDatabase(addressTokenTransactions, transactionDao, coinId) {
    for (let address in addressTokenTransactions) {
        const { deposits, withdraws } = addressTokenTransactions[address];
        for (const deposit of deposits) {
            const { from, hash, tokens, timeStamp } = deposit;
            let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) 
                SELECT "${hash}", "${tokens}", "Receive", "${from}", ${Number(timeStamp)}, ${coinId},
                Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
            await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
        }
        for (const withdraw of withdraws) {
            const { to, hash, tokens, timeStamp } = withdraw;
            let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) 
                SELECT "${hash}", "${tokens}", "Send", "${to}", ${Number(timeStamp)}, ${coinId},
                Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
            await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
        }
    }
}

async function insertEthTransactionIfNotExists(addressTransaction, addressDao, coinId) {
    // console.log(addressTransaction);
    for (const address in addressTransaction) {
        const { transactions } = addressTransaction[address];
        for (const transaction of transactions) {
            let sql = `SELECT * from Transactions INNER JOIN Addresses ON Transactions.address_id = Addresses.id INNER JOIN Wallets ON Transactions.wallet_id = Wallets.id
                 WHERE UPPER(tx_id) = UPPER("${transaction.hash}") AND Wallets.coin_id = ${coinId}`;
            let rows = await addressDao.executeSql(sql);
            if (!rows.length) {
                console.log(`New transaction ${transaction.hash} found for ${address}`);
                await insertEthTransactionsToDatabase({ [address]: { balance: addressTransaction[address].balance, transactions: [transaction] } }, addressDao, coinId);
                console.log(`New transaction ${transaction.hash} added`);
            }
        }
    }
}

async function insertTokenTransactionIfNotExists(tokenTransactions, addressDao, coinId) {
    // console.log(tokenTransactions);
    for (const address in tokenTransactions) {
        const { deposits, withdraws } = tokenTransactions[address];
        for (const deposit of deposits) {
            const { from, hash, tokens, timeStamp } = deposit;
            let sql = `SELECT * from Transactions INNER JOIN Addresses ON Transactions.address_id = Addresses.id INNER JOIN Wallets ON Wallets.id = Transactions.wallet_id 
                     WHERE UPPER(tx_id) = UPPER("${hash}") AND Wallets.coin_id = ${coinId} AND Transactions.type = "Receive"`;
            let rows = await addressDao.executeSql(sql);
            if (!rows.length) {
                console.log(`New ERC transaction ${hash} found for ${address}`);
                let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) 
                        SELECT "${hash}", ${tokens}, "Receive", "${from}", ${Number(timeStamp)}, ${coinId},
                        Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
                await addressDao.executeSql(sql);
                console.log(`New ERC transaction ${hash} added`);
            }
        }
        for (const withdraw of withdraws) {
            const { to, hash, tokens, timeStamp } = withdraw;
            let sql = `SELECT * from Transactions INNER JOIN Addresses ON Transactions.address_id = Addresses.id INNER JOIN Wallets ON Wallets.id = Transactions.wallet_id 
                     WHERE UPPER(tx_id) = UPPER("${hash}") AND Wallets.coin_id = ${coinId} AND Transactions.type = "Send"`;
            let rows = await addressDao.executeSql(sql);
            if (!rows.length) {
                console.log(`New ERC transaction ${hash} found for ${address}`);
                let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) 
                        SELECT "${hash}", ${tokens}, "Send", "${to}", ${Number(timeStamp)}, ${coinId},
                        Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
                await addressDao.executeSql(sql);
                console.log(`New ERC transaction ${hash} added`);
            }
        }
    }
}

async function insertEthTransactionsToDatabase(addressTransactions, transactionDao, coinId) {
    for (const address in addressTransactions) {
        const { transactions } = addressTransactions[address];
        for (const transaction of transactions) {
            const { hash, value, from, to, timeStamp, input } = transaction;
            let type, opponentAddress = to;
            if (input != "0x") {
                type = "Contract Interaction";
                let sql = `INSERT INTO Transactions(tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id)
                SELECT "${hash}", "${value}", "${type}", "${opponentAddress}", ${Number(timeStamp)}, ${coinId}, 
                Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
                await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
            }
            else {
                if (from.toUpperCase() == address.toUpperCase()) {
                    type = "Send";
                    let sql = `INSERT INTO Transactions(tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id)
                        SELECT "${hash}", "${value}", "${type}", "${opponentAddress}", ${Number(timeStamp)}, ${coinId}, 
                        Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
                    await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
                }
                if (to.toUpperCase() == address.toUpperCase()) {
                    type = "Receive";
                    opponentAddress = from;
                    let sql = `INSERT INTO Transactions(tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id)
                        SELECT "${hash}", "${value}", "${type}", "${opponentAddress}", ${Number(timeStamp)}, ${coinId}, 
                        Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
                    await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
                }
            }
        }
    }
}

async function insertWalletToDatabase(addressesTransactions, walletDao, coinId) {
    let sql = `SELECT decimal_point FROM Coins WHERE id = ${coinId}`;
    let row = await walletDao.executeSql(sql);
    row = row[0];
    console.log("insertWalletToDatabase")
    for (let address in addressesTransactions) {
        const { balance } = addressesTransactions[address];
        sql = `INSERT INTO Wallets(address_id, coin_id, balance) SELECT id, ${coinId}, "${balance?.toString()}" FROM Addresses WHERE address = "${address}"`;
        console.log(`Adding new token wallet for address ${address}`);
        await walletDao.executeSql(sql);
    }
}

async function updateWalletBalance(addressesTransactions, walletDao, coinId) {
    let sql = `SELECT decimal_point FROM Coins WHERE id = ${coinId}`;
    let row = await walletDao.executeSql(sql);
    row = row[0];
    console.log("updateWalletBalance")
    for (let address in addressesTransactions) {
        const { balance } = addressesTransactions[address];
        console.log(address, balance?.toString());
        sql = `UPDATE Wallets SET balance = "${balance?.toString()}" WHERE coin_id = ${coinId} AND address_id IN (SELECT id FROM Addresses WHERE address = "${address}")`
        await walletDao.executeSql(sql);
    }
}

async function getTokenTransactions(coin, web3, fromBlock, ...addresses) {
    let blockTimestamp = {
        add: function (block, cb) {
            if (!(block in this)) {
                this[block] = [];
            }
            this[block].push(cb);
        },
        getBlocks: function () {
            return Object.keys(this).filter(e => e != "add" && e != "getBlocks");
        }
    };
    if (!fromBlock) {
        let latestBlock = await web3.eth.getBlockNumber();
        fromBlock = latestBlock >> 1;
    }
    let toBlock = "latest";
    let contract = new web3.eth.Contract(JSON.parse(coin.abi), coin.contract_address);
    let withdraws = await contract.getPastEvents("Transfer", {
        filter: { from: addresses },
        fromBlock, toBlock
    });
    let deposits = await contract.getPastEvents("Transfer", {
        filter: { to: addresses },
        fromBlock, toBlock
    });
    let addressesTokenTransactions = addresses.reduce((obj, addr) => {
        obj[addr] = { deposits: [], withdraws: [] };
        return obj;
    }, {});
    addressesTokenTransactions.count = withdraws.length + deposits.length;
    withdraws.forEach(wth => {
        wth.returnValues["hash"] = wth.transactionHash;
        blockTimestamp.add(wth.blockNumber, timestamp => wth.returnValues.timeStamp = timestamp);
        addressesTokenTransactions[wth.returnValues.from].withdraws.push(wth.returnValues);
    });
    deposits.forEach(dep => {
        dep.returnValues["hash"] = dep.transactionHash;
        blockTimestamp.add(dep.blockNumber, timestamp => dep.returnValues.timeStamp = timestamp);
        addressesTokenTransactions[dep.returnValues.to].deposits.push(dep.returnValues);
    });
    await Promise.all([
        ...blockTimestamp.getBlocks().map(blockNumber => web3.eth.getBlock(blockNumber).then(res => blockTimestamp[res.number].forEach(cb => cb(res.timestamp)))),
        ...addresses.map(address => contract.methods.balanceOf(address).call().then(bal => {
            addressesTokenTransactions[address].balance = new BigNumber(bal);
        }))]);
    return addressesTokenTransactions;
}

function getEthTransactionCount(addressesTransactions) {
    let count = 0;
    for (let address in addressesTransactions) {
        const { transactions } = addressesTransactions[address];
        count += transactions.length;
    }
    return count;
}

async function removeWalletAndAddressWithoutTransactions(networkId, coinType, account, addressDao) {
    let chains = [0, 1];
    for (let chain of chains) {
        let sql = `SELECT id, path, CAST(replace(replace(path, rtrim(path, "1234567890'"), ""), "'", "") as decimal) as "lastIndex" FROM Addresses WHERE id IN(SELECT address_id FROM Transactions) AND network_id = ${networkId} AND path LIKE "m/44'/${coinType}/${account}'/${chain}/%"
        ORDER BY CAST(replace(replace(path, rtrim(path, "1234567890'"), ""), "'", "") as decimal) DESC LIMIT 1`;
        let row = (await addressDao.executeSql(sql)).pop();

        if(row){
            sql = `SELECT id, path from Addresses WHERE CAST(replace(replace(path, rtrim(path, "1234567890'"), ""), "'", "") as decimal) > ${row.lastIndex} AND network_id = ${networkId} AND path LIKE "m/44'/${coinType}/${account}'/${chain}/%"`;
            let addressesToDelete = await addressDao.executeSql(sql);
            if (addressesToDelete.length > 0) {
                let deleteWalletSql = addressesToDelete.reduce((sql, cur, idx) => {
                    return idx == addressesToDelete.length - 1 ? sql + cur.id + ")" : sql + cur.id + ","
                }, "DELETE FROM Wallets WHERE address_id IN (");
                await addressDao.executeSql(deleteWalletSql);
                let deleteAddressSql = addressesToDelete.reduce((sql, cur, idx) => {
                    return idx == addressesToDelete.length - 1 ? sql + cur.id + ")" : sql + cur.id + ","
                }, "DELETE FROM Addresses WHERE id IN (");
                await addressDao.executeSql(deleteAddressSql);
            }
        }
    }
}

async function getSmartContractLogo(smartContractAddress) {
    let coinGeckoApi = `https://api.coingecko.com/api/v3/coins/ethereum/contract/${smartContractAddress}`;
    try {
        let result = await axios.get(coinGeckoApi);
        return result.data.image.large;
    }
    catch (error) {
        console.log(error);
        return "";
    }
}

async function getAddressesTransactions(ethScanService, web3, addresses) {
    let addressesTransactions = await ethScanService.getAddressesTransactions(...addresses);
    await Promise.all(Object.keys(addressesTransactions).map(address => {
        return web3.eth.getBalance(address).then(bal => addressesTransactions[address].balance = new BigNumber(bal));
    }));
    return addressesTransactions;
}

class EthereumService extends CryptoService {

    static networkName = global.isTestnet ? "Ethereum Testnet" : "Ethereum";

    constructor(mnemonic) {
        super(mnemonic);
        this.COIN_TYPE = this.isTestnet ? "1'" : "60'";
        this.coinId = this.isTestnet ? 7 : 2;
        this.networkId = this.isTestnet ? 5 : 2;
        this._ethScanService = new EtherscanService(this.isTestnet);
        this.ETH_ENDPOINT = this.isTestnet ?
            "https://ropsten.infura.io/v3/49f93f58009542de8f19995e8728bb10" :
            "https://mainnet.infura.io/v3/49f93f58009542de8f19995e8728bb10"
        this.web3 = new Web3(new Web3.providers.HttpProvider(this.ETH_ENDPOINT));
        this._dataStorage = {
            signedTransactions: []
        };
    }

    async withdraw() {
        const { signedTransactions } = this._dataStorage;
        if (signedTransactions.length) {
            for (const signedTransaction of signedTransactions) {
                this.web3.eth.sendSignedTransaction(signedTransaction.hash).once("confirmation", async (_, receipt) => {
                    //txId, blockNumber, gasUsed
                    let data = await signedTransaction.callback(receipt.transactionHash, receipt.blockNumber, receipt.gasUsed);
                    this.eventEmitter.emit("withdraw", new EventResponse(1, data, "Withdrawal successful"));
                });
            }
            this._dataStorage.signedTransactions = [];
            return new EventResponse(1, "", "")
        }
        else {
            this.eventEmitter.emit("withdraw", new EventResponse(0, "", "Please create withdrawal first"));
            return new EventResponse(0, "", "Please create withdrawal first")
        }
    }

    async createWithdrawal(withdrawDTO, coinId) {
        this._dataStorage.signedTransactions = [];
        if (!(withdrawDTO instanceof EthWithdrawDTO)) {
            throw new Error("Invalid parameter passed. Expected ETH WithdrawDTO");
        }

        const { fromAddress, withdrawalAddresses, total: amount } = withdrawDTO;

        let coinDao = new CoinDao();
        let addressDao = new AddressDao();
        let walletDao = new WalletDao();
        let transactionDao = new TransactionDao();
        let coinsToWithdraw = await coinDao.orConditionalGet(new Coin(coinId));
        if (!coinsToWithdraw.length) {
            throw new Error("Unsupported coin");
        }
        let addressToWithdraw = await addressDao.orConditionalGet(new Address(null, fromAddress));
        if (!addressToWithdraw.length) {
            throw new Error("Invalid address provided");
        }

        for (const { address: toAddress } of withdrawalAddresses) {
            if (!this.web3.utils.isAddress(toAddress)) {
                throw new Error("Invalid to address provided");
            }
        }

        let sql = `SELECT * FROM Wallets WHERE coin_id = ${coinId} AND address_id IN (SELECT id FROM Addresses WHERE address = "${fromAddress}")`;
        let toWithdrawWallet = await coinDao.executeSql(sql);
        if (!toWithdrawWallet.length) {
            throw new Error("The provided address doens't have wallet for the provided coin");
        }

        let ethWalletToWithdraw = await walletDao.executeSql(`SELECT * FROM Wallets WHERE coin_id = ${this.coinId} AND address_id IN (SELECT id FROM Addresses WHERE address = "${fromAddress}")`);
        ethWalletToWithdraw = ethWalletToWithdraw.pop();
        coinsToWithdraw = coinsToWithdraw.pop();
        toWithdrawWallet = toWithdrawWallet.pop();
        addressToWithdraw = addressToWithdraw.pop();

        let latestEthWalletBalance = await this.web3.eth.getBalance(addressToWithdraw.address);
        if (!new BigNumber(latestEthWalletBalance).isEqualTo(new BigNumber(ethWalletToWithdraw.balance))) {
            console.log(ethWalletToWithdraw.balance + " vs " + latestEthWalletBalance);
            await walletDao.update(new Wallet(ethWalletToWithdraw.id, null, null, latestEthWalletBalance));
        }

        if (coinsToWithdraw.contract_address) {
            let contract = new this.web3.eth.Contract(JSON.parse(coinsToWithdraw.abi), coinsToWithdraw.contract_address);
            let latestWalletBalance = await contract.methods.balanceOf(addressToWithdraw.address).call();
            if (!new BigNumber(toWithdrawWallet.balance).isEqualTo(new BigNumber(latestWalletBalance))) {
                console.log(toWithdrawWallet.balance + " vs " + latestWalletBalance);
                await walletDao.update(new Wallet(toWithdrawWallet.id, null, null, latestWalletBalance));
            }
            if (new BigNumber(latestWalletBalance).isLessThan(amount)) {
                throw new Error("Insufficient balance");
            }

            let hdNode = this.masterNode.derive(addressToWithdraw.path);
            let privateKey = hdNode.privateKey;
            let nouce = await this.web3.eth.getTransactionCount(fromAddress);

            let averageGasPriceFromLastBlock = await this.web3.eth.getGasPrice();
            console.log("Average gas price", averageGasPriceFromLastBlock);
            let estimatedFee = new BigNumber("0");
            await Promise.all(withdrawalAddresses.map(e => {
                return contract.methods.transfer(e.address, e.value?.toString()).estimateGas({ from: fromAddress })
                    .then(gas => estimatedFee = estimatedFee.plus(new BigNumber(gas)));
            }));
            estimatedFee = estimatedFee.times(new Number(averageGasPriceFromLastBlock));

            if (new BigNumber(latestEthWalletBalance).isLessThan(estimatedFee)) {
                throw new Error("Insuficcient ETH for gas fee");
            }
            this._dataStorage.ethWallet = ethWalletToWithdraw;
            this._dataStorage.tokenWallet = toWithdrawWallet;
            this._dataStorage.withdrawCoin = coinsToWithdraw;
            withdrawalAddresses.forEach(e => {
                let input = contract.methods.transfer(e.address, e.value?.toString()).encodeABI();
                let rawTransaction = {
                    from: fromAddress,
                    gasPrice: this.web3.utils.toHex(averageGasPriceFromLastBlock),
                    gasLimit: this.web3.utils.toHex(210000),
                    to: coinsToWithdraw.contract_address,
                    value: "0x0",
                    data: input,
                    nonce: this.web3.utils.toHex(nouce++)
                };
                let transaction = new Tx(rawTransaction, { chain: this.isTestnet ? "ropsten" : "mainnet" });
                transaction.sign(privateKey);
                this._dataStorage.signedTransactions.push({
                    hash: "0x" + transaction.serialize().toString("hex"),
                    callback: async (txId, blockNumber, gasUsed) => {
                        let latestEthWallet, latestTokenWallet, ethTransaction, tokenTransaction;
                        await Promise.all([
                            this.web3.eth.getBalance(addressToWithdraw.address).then(bal => {
                                latestEthWallet = new Wallet(ethWalletToWithdraw.id, null, null, bal);
                                return walletDao.update(latestEthWallet);
                            }),
                            contract.methods.balanceOf(addressToWithdraw.address).call().then(bal => {
                                latestTokenWallet = new Wallet(toWithdrawWallet.id, null, null, bal);
                                return walletDao.update(latestTokenWallet);
                            })
                        ]);
                        let transactionFee = new BigNumber(gasUsed).times(new BigNumber(averageGasPriceFromLastBlock));
                        let timestamp = await this.web3.eth.getBlock(blockNumber).then(res => res.timestamp);
                        ethTransaction = new Transaction(null, txId, transactionFee?.toString(), "Contract Interaction", coinsToWithdraw.contract_address,
                            timestamp, ethWalletToWithdraw.id, ethWalletToWithdraw.coin_id, ethWalletToWithdraw.address_id);
                        tokenTransaction = new Transaction(null, txId, e.value?.toString(), "Send", e.address, timestamp, toWithdrawWallet.id,
                            toWithdrawWallet.coin_id, toWithdrawWallet.address_id);
                        await Promise.all([
                            transactionDao.add(tokenTransaction),
                            transactionDao.add(ethTransaction)
                        ]);
                        await Promise.all([
                            walletDao.andConditionalGet(latestEthWallet).then(row => latestEthWallet = row.pop()),
                            walletDao.andConditionalGet(latestTokenWallet).then(row => latestTokenWallet = row.pop()),
                            transactionDao.andConditionalGet(ethTransaction).then(row => ethTransaction = row.pop()),
                            transactionDao.andConditionalGet(tokenTransaction).then(row => tokenTransaction = row.pop())
                        ]);
                        return {
                            latestEthWallet, latestTokenWallet, ethTransaction, tokenTransaction
                        }
                    }
                });
            });
            return estimatedFee.times(new BigNumber("1e-18")).toFixed();
        }
        else {
            let latestWalletBalance = await this.web3.eth.getBalance(fromAddress);
            if (!new BigNumber(ethWalletToWithdraw.balance).isEqualTo(new BigNumber(latestWalletBalance))) {
                console.log(ethWalletToWithdraw.balance + " vs " + latestWalletBalance);
                await walletDao.update(new Wallet(ethWalletToWithdraw.id, null, null, latestWalletBalance));
            }
            if (new BigNumber(latestWalletBalance).isLessThan(amount)) {
                throw new Error("Insufficient balance");
            }

            let hdNode = this.masterNode.derive(addressToWithdraw.path);
            let privateKey = hdNode.privateKey;
            let nouce = await this.web3.eth.getTransactionCount(fromAddress);

            let averageGasPriceFromLastBlock = await this.web3.eth.getGasPrice();
            let estimatedFee = new BigNumber("0");
            this._dataStorage.ethWallet = ethWalletToWithdraw;
            this._dataStorage.withdrawCoin = coinsToWithdraw;

            withdrawalAddresses.forEach(e => {
                estimatedFee = estimatedFee.plus(new BigNumber(21000));
                let rawTransaction = {
                    from: fromAddress,
                    gasPrice: this.web3.utils.toHex(averageGasPriceFromLastBlock),
                    gasLimit: this.web3.utils.toHex(210000),
                    to: e.address,
                    value: this.web3.utils.toHex(e.value?.toString()),
                    data: "0x0",
                    nonce: this.web3.utils.toHex(nouce++)
                };
                let transaction = new Tx(rawTransaction, { chain: this.isTestnet ? "ropsten" : "mainnet" });
                transaction.sign(privateKey);
                this._dataStorage.signedTransactions.push({
                    hash: "0x" + transaction.serialize().toString("hex"),
                    callback: async (txId, blockNumber) => {
                        let latestEthWallet, ethTransaction;
                        await this.web3.eth.getBalance(addressToWithdraw.address).then(bal => {
                            latestEthWallet = new Wallet(ethWalletToWithdraw.id, null, null, bal);
                            return walletDao.update(latestEthWallet);
                        });
                        let timestamp = await this.web3.eth.getBlock(blockNumber).then(res => res.timestamp);
                        ethTransaction = new Transaction(null, txId, e.value?.toString(), "Send", e.address, timestamp, toWithdrawWallet.id,
                            toWithdrawWallet.coin_id, toWithdrawWallet.address_id);
                        await transactionDao.add(ethTransaction);
                        await Promise.all([
                            walletDao.andConditionalGet(latestEthWallet).then(row => latestEthWallet = row.pop()),
                            transactionDao.andConditionalGet(ethTransaction).then(row => ethTransaction = row.pop())
                        ]);
                        return {
                            latestEthWallet, ethTransaction
                        };
                    }
                });
            });
            estimatedFee = estimatedFee.times(new Number(averageGasPriceFromLastBlock));
            if (new BigNumber(latestEthWalletBalance).isLessThan(estimatedFee)) {
                this._dataStorage.signedTransactions = [];
                throw new Error("Insuficcient ETH for gas fee");
            }
            return estimatedFee.times(new BigNumber("1e-18")).toFixed();
        }
    }

    async generateAddress(account = 0, label, isInternal) {
        if (!(typeof isInternal === "boolean")) {
            throw new Error("Invalid isInternal, expected Boolean");
        }
        let unusedPath = await super._getLatestPath(`m/44'/${this.COIN_TYPE}/${account}'/${isInternal * 1}/`);
        let hdNode = this.masterNode.derive(unusedPath);
        let privateKey = hdNode.privateKey;
        let address = ethUtil.toChecksumAddress(ethUtil.privateToAddress(privateKey).toString("hex"));
        let newAddress = new Address("", address, unusedPath, this.COIN_TYPE, label, this.networkId);
        let addressDao = new AddressDao();
        let walletDao = new WalletDao();
        await addressDao.add(newAddress);
        let generatedAddress = await addressDao.andConditionalGet(newAddress);
        generatedAddress = generatedAddress.pop();
        await insertWalletToDatabase({ [generatedAddress.address]: { balance: 0 } }, walletDao, this.coinId);
        let tokens = await this.getTokens();
        await Promise.all(tokens.map(t => insertWalletToDatabase({ [generatedAddress.address]: { balance: 0 } }, walletDao, t.id)));
        return generatedAddress;
    }

    async addToken(smartContract, abi, account = 0) {
        try {
            let promises = [];
            let coinDao = new CoinDao();
            let addressDao = new AddressDao();
            let coin = new Coin(null, null, smartContract, this.networkId, null);
            // await coinDao.executeSql(`DELETE FROM Coins WHERE contract_address = "${smartContract}"`);///TO REMOVE, TESTING PURPOSE ONLY
            let results = await coinDao.andConditionalGet(coin);
            if (results.length) {
                throw new Error(`${smartContract} already supported`);
            }
            let walletsToAdd = await coinDao.executeSql(`SELECT * FROM Coins WHERE network_id = ${this.networkId}`)
            if (!abi) {
                promises.push(this._ethScanService.getContractAbi(smartContract).then(abi => coin.abi = abi));
            }
            if (!this.isTestnet) {
                promises.push(getSmartContractLogo(smartContract).then(logoUrl => coin.logoUrl = logoUrl));
            }
            await Promise.all(promises);
            let contractInstance = new this.web3.eth.Contract(JSON.parse(coin.abi), smartContract);
            await Promise.all([
                contractInstance.methods.symbol().call().then(symbol => coin.symbol = symbol),
                contractInstance.methods.decimals().call().then(decimal => coin.decimal_point = decimal)
            ]);
            let addCoinSql = `INSERT INTO Coins (symbol, contract_address, network_id, abi, logo_url, decimal_point) 
                VALUES ("${coin.symbol}", "${coin.contract_address}", ${this.networkId}, '${coin.abi}', "${coin.logoUrl}", ${coin.decimal_point})`;
            await coinDao.executeSql(addCoinSql);
            let newlyAddedCoin = await coinDao.executeSql(`SELECT * FROM Coins WHERE symbol = "${coin.symbol}" AND contract_address = "${coin.contract_address}" AND network_id = ${this.networkId}`);
            newlyAddedCoin = newlyAddedCoin.pop();
            // console.log(newlyAddedCoin);
            const chains = [0, 1];
            for (let chain of chains) {
                console.log("Starting with chain " + chain);
                let start = 0;
                let end = 20;
                while (start < end) {
                    let { addresses, addressesPath } = deriveAddressesAndPath(this.masterNode, start, end, this.COIN_TYPE, account, chain);
                    let tokenTransactions = await getTokenTransactions(newlyAddedCoin, this.web3, null, ...addresses);
                    // console.log(tokenTransactions);
                    start = end;
                    if (tokenTransactions.count) {
                        delete tokenTransactions.count;
                        await insertAddressesAndWalletsIfNotExists(addresses, addressesPath, chain, this.networkId, addressDao, walletsToAdd);
                        await insertWalletToDatabase(tokenTransactions, coinDao, newlyAddedCoin.id);
                        await insertTokenTransactionsToDatabase(tokenTransactions, coinDao, newlyAddedCoin.id);
                        end += 20;
                    }
                }
            }
            await removeWalletAndAddressWithoutTransactions(this.networkId, this.COIN_TYPE, account, addressDao);
            this.eventEmitter.emit("addToken", new EventResponse(1, "", `ERC20 token ${smartContract} successfully added`));
            return new EventResponse(1, "", "");;
        }
        catch (error) {
            // console.error(error);
            this.eventEmitter.emit("addToken", new EventResponse(0, "", `ERC20 token ${smartContract} failed to add`));
            return new EventResponse(0, "", `ERC20 token failed to add. ${error}`);
        }
    }

    async getTokens() {
        let coinDao = new CoinDao();
        let sql = `SELECT * FROM Coins WHERE contract_address != "" AND network_id = ${this.networkId}`;
        return coinDao.executeSql(sql);
    }

    async refresh(account = 0) {
        let addressDao = new AddressDao();
        try {
            let addressesTransactions, tokenTransactions = {};
            let tokens = await this.getTokens();
            let addresses = await addressDao.executeSql(`SELECT * FROM Addresses WHERE path LIKE "m/44'/${this.COIN_TYPE}/${account}'/%" AND network_id = ${this.networkId}`);
            addresses = addresses.map(a => a.address);
            let apiPromises = [];
            apiPromises.push(getAddressesTransactions(this._ethScanService, this.web3, addresses).then(res => addressesTransactions = res));
            for (let token of tokens) {
                apiPromises.push(getTokenTransactions(token, this.web3, null, ...addresses).then(res => tokenTransactions[token.id] = res));
            }
            await Promise.all(apiPromises);
            await insertEthTransactionIfNotExists(addressesTransactions, addressDao, this.coinId);
            updateWalletBalance(addressesTransactions, addressDao, this.coinId);
            for (let token of tokens) {
                delete tokenTransactions[token.id].count;
                await insertTokenTransactionIfNotExists(tokenTransactions[token.id], addressDao, token.id);
                await updateWalletBalance(tokenTransactions[token.id], addressDao, token.id);
            }
            this.eventEmitter.emit("refresh", new EventResponse(1, "", "Wallet refresh successfully"));
        }
        catch (error) {
            console.error(error);
            this.eventEmitter.emit("refresh", new EventResponse(0, "", error.message));
            return false;
        }
    }

    async create(account = 0) {
        try{
            await this.generateAddress(account, "master", false)
            this.eventEmitter.emit("import", new EventResponse(1, "", "Wallet successfully created"));
            return true;
        } catch (error) {
            this.eventEmitter.emit("import", new EventResponse(0, "", error.message));
            return false;
        }
    }

    async import(account = 0) {
        let chains = [0, 1];
        let addressDao = new AddressDao();
        let walletDao = new WalletDao();
        let transactionDao = new TransactionDao();
        let addressFound = false;
        try {
            console.log("Importing Ethereum wallet");
            let tokens = await this.getTokens();
            for (let chain of chains) {
                console.log("Starting with chain " + chain);
                let start = 0;
                let end = 5;
                // let end = 20;
                while (start < end) {
                    let transactionCounts = 0;
                    let addressesTransactions = {}, tokenTransactions = {};
                    let { addresses, addressesPath } = deriveAddressesAndPath(this.masterNode, start, end, this.COIN_TYPE, account, chain);
                    let apiPromises = [];
                    apiPromises.push(getAddressesTransactions(this._ethScanService, this.web3, addresses).then(res => addressesTransactions = res));
                    for (let token of tokens) {
                        apiPromises.push(getTokenTransactions(token, this.web3, null, ...addresses).then(res => tokenTransactions[token.id] = res));
                    }
                    await Promise.all(apiPromises);
                    let count = getEthTransactionCount(addressesTransactions);
                    transactionCounts += count;
                    transactionCounts += Object.keys(tokenTransactions).reduce((count, key) => count + tokenTransactions[key].count, 0);
                    start = end;
                    if (transactionCounts > 0) {
                        addressFound = true
                        await insertAddressesToDatabase(addresses, addressesPath, chain, this.networkId, addressDao);
                        await insertWalletToDatabase(addressesTransactions, walletDao, this.coinId);
                        await insertEthTransactionsToDatabase(addressesTransactions, walletDao, this.coinId);
                        for (let token of tokens) {
                            delete tokenTransactions[token.id].count;
                            await insertWalletToDatabase(tokenTransactions[token.id], transactionDao, token.id);
                            await insertTokenTransactionsToDatabase(tokenTransactions[token.id], transactionDao, token.id);
                        }
                        end += 5;
                        // end += 20;
                    }
                }
            }
            //Remove addresses and wallets with no transaction starting from last address with transaction
            await removeWalletAndAddressWithoutTransactions(this.networkId, this.COIN_TYPE, account, addressDao);
            
            if(!addressFound) await this.generateAddress(account, "master", false)
            
            this.eventEmitter.emit("import", new EventResponse(1, "", "Wallet successfully imported"));
            return true;
        } catch (error) {
            console.error('ETH import got error', error);
            this.eventEmitter.emit("import", new EventResponse(0, "", error.message));
            return false;
        }
    }
}

export default EthereumService;