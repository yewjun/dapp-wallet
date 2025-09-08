import TronWeb from 'tronweb';

import CryptoService from "./CryptoService";
import Address from '../../models/refactor/Address';
import AddressDao from '../../dao/AddressDao';
import WalletDao from '../../dao/WalletDao';
import TransactionDao from '../../dao/TransactionDao';
import CoinDao from '../../dao/CoinDao';
import Coin from '../../models/refactor/Coin';
import Wallet from '../../models/refactor/Wallet';
import TronscanService from '../../services/api/Tronscan';
import EventResponse from '../../models/refactor/EventResponse';
import { TrxWithdrawDTO } from '../../models/Tron/refactor/WithdrawDTO';

const STEP_BACK_SECONDS = 0.2;

function surpressUniqueConstraintError(error) {
    if (!error.message.toUpperCase().includes("SQLITE_CONSTRAINT_UNIQUE")) {
        throw (error);
    }
    else {
        console.log("Error surpressed", error);
    }
}

function sleep(seconds) {
    return new Promise(res => setTimeout(_ => res(), seconds * 1000))
}



async function deriveAddressesPathBalance(that, masterNode, start, end, account) {
    let addresses = [];
    let addressesPathBalance = {};
    while (start < end) {
        let path = `m/44'/195'/${account}'/0/${start}'`;
        let privateKey = derivePrivateKeyFromPath(masterNode, path);
        let tronWeb = that.initTronWebInstance(privateKey);
        let address = tronWeb.defaultAddress.base58;
        let balance = await tronWeb.trx.getBalance(address)
        addresses.push(address)
        addressesPathBalance[address] = {
            path, 
            balance: {[that.coinId]: balance}
        };
        start++;
    }
    return {
        addresses, addressesPathBalance
    }
}

function derivePrivateKeyFromPath(masterNode, path) {
    let hdNode = masterNode.derive(path);
    return hdNode.privateKey.toString('hex');
}

async function insertAddressesToDatabase(address, path, balance, isInternal, networkId, addressDao) {
    console.log("Found TRON address " + address);
    let newAddress = new Address("", address, path, isInternal, "", networkId);
    //insert new address to Addresses database table
    await addressDao.add(newAddress);
    await Promise.all(Object.keys(balance).map(async coinId => {
        //insert new address to Wallet database table
        let sql = `INSERT INTO Wallets (address_id, coin_id, balance) SELECT id, ${coinId}, ${balance[coinId].toString()} from Addresses WHERE address = '${address}'`
        await addressDao.executeSql(sql);
    }))
}

async function insertTrxTransactionToDatabase(transaction, address, transactionDao) {
    let type, opponent_address = "";
    let { hash, amount, timestamp, coinId, toAddress, contractType, ownerAddress, toAddressList} = transaction;
    if(contractType !== 1 && ownerAddress === address) {
        // this is a contract send transaction
        type = "Contract Interaction"
        opponent_address = toAddress
    }else if(contractType === 1 && ownerAddress === address) {
        type = "Send"
        opponent_address = toAddress
    }else if(contractType === 1 && Boolean(toAddressList.find(addr => addr === address))){
        type = "Receive"
        opponent_address = ownerAddress
    }else return;
    
    let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) SELECT 
        '${hash}', 
        '${amount}', 
        '${type}', 
        '${opponent_address}', 
        '${timestamp/1000}', 
        '${coinId}', 
        Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`
    await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
}

async function insertTokenTransactionToDatabase(transaction, address, transactionDao) {
    let opponent_address = '';
    let { transaction_id, quant, event_type, block_ts, coinId, to_address, from_address } = transaction;
    if(from_address === address) opponent_address = to_address
    if(to_address === address) opponent_address = from_address
    let sql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) SELECT 
        '${transaction_id}', 
        '${quant}', 
        '${event_type}', 
        '${opponent_address}', 
        '${block_ts/1000}', 
        '${coinId}', 
        Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`
    await transactionDao.executeSql(sql).catch(surpressUniqueConstraintError);
}

async function insertTransactionsToDatabase(addressesTransactions, transactionDao, coinId) {
    for (let address in addressesTransactions){
        for(let transaction of addressesTransactions[address]){
            if(transaction.coinId === coinId) {
                await insertTrxTransactionToDatabase(transaction, address, transactionDao);
            }else {
                await insertTokenTransactionToDatabase(transaction, address, transactionDao);
            }
        }
    }
}

async function insertTrxTransactionIfNotExists(addressTransaction, addressDao) {
    for(const address of Object.keys(addressTransaction)) {
        for(const trx of addressTransaction[address]) {
            let { hash, coinId } = trx;
            let sql = `SELECT * from Transactions INNER JOIN Addresses ON Transactions.address_id = Addresses.id INNER JOIN Wallets ON Transactions.wallet_id = Wallets.id
                 WHERE UPPER(tx_id) = UPPER("${hash}") AND Wallets.coin_id = ${coinId}`;
            let rows = await addressDao.executeSql(sql);
            if (!rows.length) {
                console.log(`New transaction ${hash} found for ${address}`);
                await insertTrxTransactionToDatabase(trx, address, addressDao );
            }
        }
    }
}

async function insertTokenTransactionIfNotExists(tokenTransactions, addressDao) {
    for(const address of Object.keys(tokenTransactions)) {
        for(const trx of tokenTransactions[address]) {
            let { transaction_id, quant, event_type, block_ts, coinId, to_address, from_address } = trx;
            let opponent_address = '';
            if(from_address === address) opponent_address = to_address
            if(to_address === address) opponent_address = from_address
            let sql = `SELECT * from Transactions INNER JOIN Addresses ON Transactions.address_id = Addresses.id INNER JOIN Wallets ON Wallets.id = Transactions.wallet_id WHERE UPPER(tx_id) = UPPER("${transaction_id}") AND Wallets.coin_id = ${coinId} AND Transactions.type = "${event_type}" AND Transactions.opponent_address = "${opponent_address}"`;
            let row = await addressDao.executeSql(sql);
            if(!row.length){
                console.log(`New TRC transaction ${transaction_id} found for ${address}`);
                let updateSql = `INSERT INTO Transactions (tx_id, amount, type, opponent_address, datetime, coin_id, wallet_id, address_id) SELECT "${transaction_id}", ${quant}, "${event_type}", "${opponent_address}", ${block_ts/1000}, ${coinId}, Wallets.id, address_id FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.coin_id = ${coinId} AND Addresses.address = '${address}'`;
                await addressDao.executeSql(updateSql)
                console.log(`New ERC transaction ${transaction_id} added`);
            }
        }
    }
}

async function updateWalletBalance(addressesBalance, walletDao) {
    for(let address of Object.keys(addressesBalance)){
        for(let coinId of Object.keys(addressesBalance[address].balance)){
            console.log(addressesBalance[address].balance[coinId].toString(), coinId, address)
            let sql = `UPDATE Wallets SET balance = "${addressesBalance[address].balance[coinId].toString()}" WHERE coin_id = ${coinId} AND address_id IN (SELECT id FROM Addresses WHERE address = "${address}")`
            await walletDao.executeSql(sql);
        }
    }
}

async function getAllCoin(networkId) {
    let coinDao = new CoinDao();
    let coinModel = new Coin('', '', '', networkId)
    return await coinDao.orConditionalGet(coinModel)
}

async function getTrcToken(coinId, networkId) {
    let allCoins = await getAllCoin(networkId)
    return allCoins.filter(coin => coin.id !== coinId);
}

async function getTrxBalance(tronscanService, addressesBalance, coinId, ...addresses) {
    await Promise.all(addresses.map(async address => {
        let trxBalance = await tronscanService.getAccountTrxBalance(address)
        addressesBalance[address] = {balance: {[coinId]: trxBalance}}
    }))
    // for(let {path} of addresses) {
        // let privateKey = derivePrivateKeyFromPath(this.masterNode, path);
        // let tronWeb = this.initTronWebInstance(privateKey);
        // let address = tronWeb.defaultAddress.base58;
        // let balance = await tronWeb.trx.getBalance(address)
        // addressesBalance[address] = {balance: {[coinId]: trxBalance}}
    // }
}

async function getTrcBalance(tronWeb, trcToken, addressesPathBalance, ...addresses) {
    await Promise.all(trcToken.map(async token => {
        let contract = await tronWeb.contract().at(token.contract_address);
        await Promise.all(addresses.map(async addr => {
            let tokenBalance = tronWeb.toDecimal(await contract.balanceOf(addr).call());
            addressesPathBalance[addr] = {
                ...addressesPathBalance[addr], 
                balance: {...addressesPathBalance[addr].balance, [token.id]: tokenBalance}
            }
        }))
    }))
}

async function removeWalletAndAddressWithoutTransactions(networkId, account, addressDao) {
    let sql = `SELECT id, path, CAST(replace(replace(path, rtrim(path, "1234567890'"), ""), "'", "") as decimal) as "lastIndex" FROM Addresses WHERE id IN (SELECT address_id FROM Transactions) AND network_id = ${networkId} AND path LIKE "m/44'/195'/${account}'/0/%" 
        ORDER BY CAST(replace(replace(path, rtrim(path, "1234567890'"), ""), "'", "") as decimal) DESC LIMIT 1`;
    let row = (await addressDao.executeSql(sql)).pop();
    if(row){
        sql = `SELECT id, path from Addresses WHERE CAST(replace(replace(path, rtrim(path, "1234567890'"), ""), "'", "") as decimal) > ${row.lastIndex} AND network_id = ${networkId} AND path LIKE "m/44'/195'/${account}'/0/%"`;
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

function onListenTxidStatus(tronscanService, txid, resolve, reject) {
    setTimeout(async () => {
        resolve(await handleTxidResult(tronscanService, txid, reject));
    }, 3000)
}

async function handleTxidResult(tronscanService, txid, reject) {
    try{
        let res = await tronscanService.getTransactionIdInfo(txid)
        if(res) return new EventResponse(1, txid, 'Withdrawal Success');
        return new EventResponse(0, txid, 'Withdrawal Failed');
    }catch(err){
        reject(err.message)
    }
}

async function insertAddressesAndWalletsIfNotExists(addresses, paths, networkId, addressDao, walletsToAdd) {
    for (let address of addresses) {
        let rows = await addressDao.executeSql(`SELECT * FROM Addresses WHERE address = "${address}" AND network_id = ${networkId} `);
        if (rows.length == 0) {
            console.log(`Address ${address} doesn't exists, adding new address`);
            await addressDao.add(new Address(null, address, paths[address], 0, "", networkId));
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
class TronService extends CryptoService {

    static mainnetNode = 'https://api.trongrid.io';
    static testnetNode = 'https://api.nileex.io';
    static node = global.isTestnet ? TronService.testnetNode : TronService.mainnetNode;

    constructor(mnemonic) {
        super(mnemonic);
        this.tronWeb = null;
        this.coinId = this.isTestnet ? 9 : 4;
        this.networkId = this.isTestnet ? 6 : 3;
        this._tronscanService = new TronscanService(this.isTestnet)
    }

    initTronWebInstance(privateKey) {
        if(!this.tronWeb){
            const HttpProvider = TronWeb.providers.HttpProvider;
            const fullNode = new HttpProvider(TronService.node);
            const solidityNode = new HttpProvider(TronService.node);
            const eventServer = new HttpProvider(TronService.node);
            
            this.tronWeb = new TronWeb(fullNode, solidityNode, eventServer, privateKey);
            return this.tronWeb;
        }

        this.tronWeb.setPrivateKey(privateKey);
        return this.tronWeb;
    }

    async addToken(smartContract, account = 0) {
        try {
            let allAddressesWithTokenTransaction = {};
            let coinDao = new CoinDao();
            let addressDao = new AddressDao();
            let coin = new Coin(null, null, smartContract, this.networkId, null);
            let walletsToAdd = await coinDao.executeSql(`SELECT * FROM Coins WHERE network_id = ${this.networkId}`)
            let results = await coinDao.andConditionalGet(coin);
            let contractDetail = await this._tronscanService.getContractDetail(smartContract);
            if (Object.keys(contractDetail.data[0].tokenInfo).length === 0){
                throw new Error(`${smartContract} not a contract`);
            }
            if (results.length) {
                throw new Error(`${smartContract} already supported`);
            }
            console.log(this.networkId)
            let addCoinSql = `INSERT INTO Coins (symbol, contract_address, network_id, logo_url, decimal_point) 
                VALUES ("${contractDetail.data[0].tokenInfo.tokenAbbr}", "${contractDetail.data[0].tokenInfo.tokenId}", ${this.networkId}, "${contractDetail.data[0].tokenInfo.tokenLogo}", ${contractDetail.data[0].tokenInfo.tokenDecimal})`;
            console.log(addCoinSql)
            await coinDao.executeSql(addCoinSql);
            var trcToken = await coinDao.executeSql(`SELECT * FROM Coins WHERE symbol = "${contractDetail.data[0].tokenInfo.tokenAbbr}" AND contract_address = "${contractDetail.data[0].tokenInfo.tokenId}" AND network_id = ${this.networkId}`);
            trcToken = trcToken.pop();
            let start = 0;
            let end = 20;
            
            while (start < end) {
                console.log(trcToken)
                trcToken = await getTrcToken(trcToken.id, this.networkId)
                // let { addresses, addressesPath } =await deriveAddressesPathBalance(this,this.masterNode, start, end, account);
                let { addresses, addressesPathBalance } = await deriveAddressesPathBalance(this, this.masterNode, start, end, account);
                console.log(addresses,addressesPathBalance);
                let addrList = JSON.parse(JSON.stringify(addresses));
                while(addrList.length) {
                    let checkAddresses = addrList.splice(0, 4)
                    await getTrcBalance(this.tronWeb, trcToken, addressesPathBalance, ...checkAddresses)
                    let addressWithTokenTransaction = await this._tronscanService.getTokenAddressesTransactions(trcToken, ...checkAddresses)
                    allAddressesWithTokenTransaction = {...allAddressesWithTokenTransaction, ...addressWithTokenTransaction}
                    await sleep(STEP_BACK_SECONDS)
                }
                let addressWithTransaction = [...new Set([...Object.keys(allAddressesWithTokenTransaction)])]
                if(addressWithTransaction.length){
                    // insert found address to database
                    await Promise.all(addresses.map( addr => insertAddressesToDatabase(addr, addressesPathBalance[addr].path, addressesPathBalance[addr].balance, 0, this.networkId, addressDao)))
                    // for(let addr of addresses){
                    //     await insertAddressesToDatabase(addr, addressesPathBalance[addr].path, addressesPathBalance[addr].balance, 0, this.networkId, addressDao)
                    // }
                    addressFound = true;
                    // insert found transaction to database
                    await insertTransactionsToDatabase(allAddressesWithTokenTransaction, transactionDao, this.coinId);
                    start = end;
                    end += 20;
                }else{
                    start = end;
                }
            }
            // await insertAddressesAndWalletsIfNotExists(addresses, addressesPath, this.networkId, addressDao, walletsToAdd);
            await removeWalletAndAddressWithoutTransactions(this.networkId, account, addressDao);
            
            // await removeWalletAndAddressWithoutTransactions(this.networkId, this.COIN_TYPE, account, addressDao);
            this.eventEmitter.emit("addToken", new EventResponse(1, "", `TRC20 token ${smartContract} successfully added`));
            console.log(end)
            return new EventResponse(1, "", "");;
        }
        catch (error) {
            console.error(error);
            // this.eventEmitter.emit("addToken", new EventResponse(0, "", `ERC20 token ${smartContract} failed to add`));
            // return new EventResponse(0, "", `ERC20 token failed to add. ${error}`);
        }
    }

    async create(account = 0) {
        try {
            await this.generateAddress(account, "master", false);
            this.eventEmitter.emit("import", new EventResponse(1, "", "Wallet successfully created"));
            return true;
        }catch(err) {
            this.eventEmitter.emit("import", new EventResponse(0, "", err.message));
            return false;
        }
    }

    async import(account = 0) {
        let addressDao = new AddressDao();
        let transactionDao = new TransactionDao();
        let start = 0;
        let end = 5;
        // let end = 20;
        let addressFound = false;
        try{
            while(start < end){
                let allAddressesWithTrxTransaction = {};
                let allAddressesWithTokenTransaction = {};
                let { addresses, addressesPathBalance } = await deriveAddressesPathBalance(this, this.masterNode, start, end, account);
                
                let trcToken = await getTrcToken(this.coinId, this.networkId)
                // console.log('TRON address & path', addresses, addressesPathBalance)

                // deep clone address list
                let addrList = JSON.parse(JSON.stringify(addresses));
                while(addrList.length) {
                    let checkAddresses = addrList.splice(0, 4)
                    await getTrcBalance(this.tronWeb, trcToken, addressesPathBalance, ...checkAddresses)
                    let addressWithTrxTransaction = await this._tronscanService.getTrxAddressesTransactions(this.coinId, ...checkAddresses)
                    let addressWithTokenTransaction = await this._tronscanService.getTokenAddressesTransactions(trcToken, ...checkAddresses)
                    allAddressesWithTrxTransaction = {...allAddressesWithTrxTransaction, ...addressWithTrxTransaction}
                    allAddressesWithTokenTransaction = {...allAddressesWithTokenTransaction, ...addressWithTokenTransaction}
                    await sleep(STEP_BACK_SECONDS)
                }
                
                let addressWithTransaction = [...new Set([...Object.keys(allAddressesWithTrxTransaction), ...Object.keys(allAddressesWithTokenTransaction)])]
                if(addressWithTransaction.length){
                    // insert found address to database
                    await Promise.all(addresses.map( addr => insertAddressesToDatabase(addr, addressesPathBalance[addr].path, addressesPathBalance[addr].balance, 0, this.networkId, addressDao)))
                    // for(let addr of addresses){
                    //     await insertAddressesToDatabase(addr, addressesPathBalance[addr].path, addressesPathBalance[addr].balance, 0, this.networkId, addressDao)
                    // }

                    addressFound = true;
        
                    // insert found transaction to database
                    await insertTransactionsToDatabase(allAddressesWithTrxTransaction, transactionDao, this.coinId);
                    await insertTransactionsToDatabase(allAddressesWithTokenTransaction, transactionDao, this.coinId);
                    start = end;
                    end += 5;
                    // end += 20;
                }else{
                    start = end;
                }
            }

            //Remove addresses and wallets with no transaction starting from last address with transaction
            await removeWalletAndAddressWithoutTransactions(this.networkId, account, addressDao);
            
            if (!addressFound) {
                await this.generateAddress(account, "master", false);
            }

            this.eventEmitter.emit("import", new EventResponse(1, "", "Wallet successfully imported"));
            return true;
        }catch(err){
            console.error(err);
            this.eventEmitter.emit("import", new EventResponse(0, "", err.message));
            return false;
        }
    }

    async generateAddress(account = 0, label, isInternal) {
        if(!(typeof isInternal === "boolean")) {
            throw new Error('Invalid isInternal, expected Boolean');
        }
        let unusedPath = await super._getLatestPath(`m/44'/195'/${account}'/${isInternal * 1}/`)
        console.log('Tron Generate Unused Path', unusedPath)
        let privateKey = derivePrivateKeyFromPath(this.masterNode, unusedPath);
        let tronWeb = this.initTronWebInstance(privateKey);
        let address = tronWeb.defaultAddress.base58;
        let addressModel = new Address("", address, unusedPath, isInternal * 1, label, this.networkId);
        let addressDao = new AddressDao();
        let walletDao = new WalletDao();
        await addressDao.add(addressModel)
        let generatedAddress = await addressDao.andConditionalGet(addressModel);
        generatedAddress = generatedAddress.pop();
        let allCoin = await getAllCoin(this.networkId)
        await Promise.all(allCoin.map(async coin => {
            let wallet = new Wallet("", generatedAddress.id, coin.id, 0);
            await walletDao.add(wallet);
        }))
        return generatedAddress;
    }

    async withdraw(withdrawDTO, coinId) {
        let txid;
        try{
            if(!(withdrawDTO instanceof TrxWithdrawDTO)) throw new Error('Invalid parameter passed. Expected TRX WithdrawDTO');
            const { fromAddress, withdrawalAddresses, amount } = withdrawDTO;
            
            let coinDao = new CoinDao();
            let addressDao = new AddressDao();
            let walletDao = new WalletDao();
            let addressToWithdraw = await addressDao.orConditionalGet(new Address(null, fromAddress))
            if(!addressToWithdraw.length) throw new Error('Invalid from address provided')
            // set private key to tronweb
            let privateKey = derivePrivateKeyFromPath(this.masterNode, addressToWithdraw[0].path);
            let tronWeb = this.initTronWebInstance(privateKey);

            for(const { address: toAddress } of withdrawalAddresses) {
                if(!tronWeb.isAddress(toAddress)) throw Error('Invalid to address provided')
            }

            let sql = `SELECT * FROM Wallets WHERE coin_id = ${coinId} AND address_id IN (SELECT id FROM Addresses WHERE address = "${fromAddress}")`
            let toWithdrawWallet = await coinDao.executeSql(sql);
            if(!toWithdrawWallet.length) throw new Error("The provided address doens't have wallet for the provided coin")

            let coinsToWithdraw = await coinDao.orConditionalGet(new Coin(coinId))
            if(!coinsToWithdraw.length) throw new Error('Unsupported coin')
            // let allCoin = await getAllCoin(this.networkId)
            // let foundCoinId = allCoin.find(coin => coin.id === coinId)
            // if(!foundCoinId) throw new Error('Unsupported coin')

            let ethWalletToWithdraw = await walletDao.executeSql(`SELECT * FROM Wallets WHERE coin_id = ${this.coinId} AND address_id IN (SELECT id FROM Addresses WHERE address = "${fromAddress}")`)
            ethWalletToWithdraw = ethWalletToWithdraw.pop();
            coinsToWithdraw = coinsToWithdraw.pop();
            toWithdrawWallet = toWithdrawWallet.pop();
            addressToWithdraw = addressToWithdraw.pop();

            let trxBalance = await tronWeb.trx.getBalance(addressToWithdraw.address)
            await walletDao.update(new Wallet(ethWalletToWithdraw.id, null, null, trxBalance))
            
            if(!coinsToWithdraw.contract_address){
                console.log('trx withdrawal')
                if(amount > trxBalance) throw new Error('Insufficient trx balance');
                await Promise.all(withdrawalAddresses.map(async addrTo => {
                    let trxBuilder = await tronWeb.transactionBuilder.sendTrx(addrTo.address, addrTo.value, fromAddress);
                    let signTrx = await tronWeb.trx.sign(trxBuilder, privateKey);
                    let broadcastTrx = await tronWeb.trx.sendRawTransaction(signTrx);
                    txid = broadcastTrx.txid;
                }))
            }else{
                console.log('trc withdrawal')
                let contract = await tronWeb.contract().at(coinsToWithdraw.contract_address);
                let tokenBalance = tronWeb.toDecimal(await contract.balanceOf(addressToWithdraw.address).call());
                await walletDao.update(new Wallet(toWithdrawWallet.id, null, null, tokenBalance))
                
                if(amount > tokenBalance) throw new Error('Insufficient token balance');
                await Promise.all(withdrawalAddresses.map(async addrTo => {
                    let contract = await tronWeb.contract().at(coinsToWithdraw.contract_address)
                    txid = await contract.transfer(addrTo.address, addrTo.value).send()
                }))
            }

            let resolver, rejecter;
            let txidCompletePromise = new Promise((resolve, reject) => {resolver = resolve; rejecter = reject})
            onListenTxidStatus(this._tronscanService, txid, resolver, rejecter)
            let txidStatus = await txidCompletePromise;
            // await this.refresh()
            return txidStatus;
        }catch(err){
            return new EventResponse(0, txid ?? "", err.message);
        }
    }

    async refresh(account = 0) {
        let addressesBalance = {}, allAddressesWithTrxTransaction = {}, allAddressesWithTokenTransaction = {}
        let addressDao = new AddressDao();
        try{
            let tokens = await getTrcToken(this.coinId, this.networkId)
            let addresses = await addressDao.executeSql(`SELECT * FROM Addresses WHERE path like "m/44'/195'/${account}'/%" AND network_id = ${this.networkId}`);
            
            if(addresses.length){
                if(!this.tronWeb) {
                    let privateKey = derivePrivateKeyFromPath(this.masterNode, addresses[0].path);
                    this.initTronWebInstance(privateKey);
                }
        
                addresses = addresses.map(a => a.address);
                while(addresses.length) {
                    let checkAddresses = addresses.splice(0, 4)
                    await getTrxBalance(this._tronscanService, addressesBalance, this.coinId, ...checkAddresses)
                    await getTrcBalance(this.tronWeb, tokens, addressesBalance, ...checkAddresses)
                    let addressWithTrxTransaction = await this._tronscanService.getTrxAddressesTransactions(this.coinId, ...checkAddresses)
                    let addressWithTokenTransaction = await this._tronscanService.getTokenAddressesTransactions(tokens, ...checkAddresses)
                    allAddressesWithTrxTransaction = {...allAddressesWithTrxTransaction, ...addressWithTrxTransaction}
                    allAddressesWithTokenTransaction = {...allAddressesWithTokenTransaction, ...addressWithTokenTransaction}
                    await sleep(STEP_BACK_SECONDS)
                }
        
                // console.log(addressesBalance)
                // console.log(allAddressesWithTrxTransaction)
                // console.log(allAddressesWithTokenTransaction)
                await updateWalletBalance(addressesBalance, addressDao)
                await insertTrxTransactionIfNotExists(allAddressesWithTrxTransaction, addressDao)
                await insertTokenTransactionIfNotExists(allAddressesWithTokenTransaction, addressDao)
    
                this.eventEmitter.emit("refresh", new EventResponse(1, "", "Wallet refresh successfully"));
            }
        }catch(err) {
            console.error(err);
            this.eventEmitter.emit("refresh", new EventResponse(0, "", err.message));
            return false;
        }
    }
}

export default TronService;