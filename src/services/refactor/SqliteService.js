import { openDatabase } from 'react-native-sqlite-storage';

class SqliteService {

    name = "db-banq.db";
    constructor() {
        this.db = {};
        this.inited = false;
        // this.dbConfig = {
        //     name: this.name,
        //     createFromLocation: 1
        // }
    }

    async bootstrap() {
        let ETH_USDT = "0xdAC17F958D2ee523a2206206994597C13D831ec7";
        let tETH_USDT = "0x101848D5C5bBca18E6b4431eEdF6B95E9ADF82FA";

        let ETH_USDT_ABI = `[{"constant":true,"inputs":[],"name":"name","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_upgradedAddress","type":"address"}],"name":"deprecate","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"_spender","type":"address"},{"name":"_value","type":"uint256"}],"name":"approve","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"deprecated","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_evilUser","type":"address"}],"name":"addBlackList","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"totalSupply","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_from","type":"address"},{"name":"_to","type":"address"},{"name":"_value","type":"uint256"}],"name":"transferFrom","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"upgradedAddress","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"address"}],"name":"balances","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"decimals","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"maximumFee","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"_totalSupply","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[],"name":"unpause","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"_maker","type":"address"}],"name":"getBlackListStatus","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"address"},{"name":"","type":"address"}],"name":"allowed","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"paused","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"who","type":"address"}],"name":"balanceOf","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[],"name":"pause","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"getOwner","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"owner","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"symbol","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_to","type":"address"},{"name":"_value","type":"uint256"}],"name":"transfer","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"newBasisPoints","type":"uint256"},{"name":"newMaxFee","type":"uint256"}],"name":"setParams","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"amount","type":"uint256"}],"name":"issue","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"amount","type":"uint256"}],"name":"redeem","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"_owner","type":"address"},{"name":"_spender","type":"address"}],"name":"allowance","outputs":[{"name":"remaining","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"basisPointsRate","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"","type":"address"}],"name":"isBlackListed","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_clearedUser","type":"address"}],"name":"removeBlackList","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"MAX_UINT","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"newOwner","type":"address"}],"name":"transferOwnership","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"_blackListedUser","type":"address"}],"name":"destroyBlackFunds","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"inputs":[{"name":"_initialSupply","type":"uint256"},{"name":"_name","type":"string"},{"name":"_symbol","type":"string"},{"name":"_decimals","type":"uint256"}],"payable":false,"stateMutability":"nonpayable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":false,"name":"amount","type":"uint256"}],"name":"Issue","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"name":"amount","type":"uint256"}],"name":"Redeem","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"name":"newAddress","type":"address"}],"name":"Deprecate","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"name":"feeBasisPoints","type":"uint256"},{"indexed":false,"name":"maxFee","type":"uint256"}],"name":"Params","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"name":"_blackListedUser","type":"address"},{"indexed":false,"name":"_balance","type":"uint256"}],"name":"DestroyedBlackFunds","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"name":"_user","type":"address"}],"name":"AddedBlackList","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"name":"_user","type":"address"}],"name":"RemovedBlackList","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"name":"owner","type":"address"},{"indexed":true,"name":"spender","type":"address"},{"indexed":false,"name":"value","type":"uint256"}],"name":"Approval","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"name":"from","type":"address"},{"indexed":true,"name":"to","type":"address"},{"indexed":false,"name":"value","type":"uint256"}],"name":"Transfer","type":"event"},{"anonymous":false,"inputs":[],"name":"Pause","type":"event"},{"anonymous":false,"inputs":[],"name":"Unpause","type":"event"}]`;
        let tETH_USDT_ABI = `[{"constant":true,"inputs":[],"name":"name","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"spender","type":"address"},{"name":"tokens","type":"uint256"}],"name":"approve","outputs":[{"name":"success","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"totalSupply","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"from","type":"address"},{"name":"to","type":"address"},{"name":"tokens","type":"uint256"}],"name":"transferFrom","outputs":[{"name":"success","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"decimals","outputs":[{"name":"","type":"uint8"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"tokenOwner","type":"address"}],"name":"balanceOf","outputs":[{"name":"balance","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[],"name":"acceptOwnership","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"owner","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"symbol","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[],"name":"drip","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"to","type":"address"},{"name":"tokens","type":"uint256"}],"name":"transfer","outputs":[{"name":"success","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":false,"inputs":[{"name":"spender","type":"address"},{"name":"tokens","type":"uint256"},{"name":"data","type":"bytes"}],"name":"approveAndCall","outputs":[{"name":"success","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"newOwner","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"tokenAddress","type":"address"},{"name":"tokens","type":"uint256"}],"name":"transferAnyERC20Token","outputs":[{"name":"success","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"tokenOwner","type":"address"},{"name":"spender","type":"address"}],"name":"allowance","outputs":[{"name":"remaining","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"_newOwner","type":"address"}],"name":"transferOwnership","outputs":[],"payable":false,"stateMutability":"nonpayable","type":"function"},{"inputs":[],"payable":false,"stateMutability":"nonpayable","type":"constructor"},{"payable":true,"stateMutability":"payable","type":"fallback"},{"anonymous":false,"inputs":[{"indexed":true,"name":"_from","type":"address"},{"indexed":true,"name":"_to","type":"address"}],"name":"OwnershipTransferred","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"name":"from","type":"address"},{"indexed":true,"name":"to","type":"address"},{"indexed":false,"name":"tokens","type":"uint256"}],"name":"Transfer","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"name":"tokenOwner","type":"address"},{"indexed":true,"name":"spender","type":"address"},{"indexed":false,"name":"tokens","type":"uint256"}],"name":"Approval","type":"event"}]`;

        let TRX_USDT = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
        let tTRX_USDT = "TK8rVX1E7ZB7KfFa7BfzNJyQzWfHouqGVr";
        let tTRX_USDT2 = "TWFSvRc4Xpokp2FgijX212QJtFZr3Tf532";

        await this._check();
        let sql = `
        DROP TABLE IF EXISTS Addresses;

        CREATE TABLE Addresses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            address TEXT,
            path TEXT,
            type INTEGER,
            label TEXT,
            network_id INTEGER,
            FOREIGN KEY(network_id) REFERENCES Networks(id)
        );

        DROP TABLE IF EXISTS Networks;

        CREATE TABLE Networks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            lastScannedBlock INTEGER
        );
        
        DROP TABLE IF EXISTS Coins;

        CREATE TABLE Coins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT,
            contract_address TEXT,
            decimal_point INTEGER,
            network_id INTEGER,
            logo_url TEXT,
            abi TEXT,
            FOREIGN KEY(network_id) REFERENCES Networks(id)
        );
        
        DROP TABLE IF EXISTS Transactions;

        CREATE TABLE Transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tx_id TEXT,
            amount TEXT,
            type TEXT,
            opponent_address TEXT,
            datetime BIGINT,
            coin_id INTEGER,
            address_id INTEGER,
            wallet_id INTEGER,
            FOREIGN KEY(coin_id) REFERENCES Coins(id),
            FOREIGN KEY(wallet_id) REFERENCES Wallets(id),
            FOREIGN KEY(address_id) REFERENCES Addresses(id),
            UNIQUE(tx_id, type, wallet_id) ON CONFLICT REPLACE
        );
        
        DROP TABLE IF EXISTS Wallets;

        CREATE TABLE Wallets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            address_id INTEGER,
            coin_id INTEGER,
            balance TEXT,
            FOREIGN KEY(address_id) REFERENCES Addresses(id),
            FOREIGN KEY(coin_id) REFERENCES Coins(id)
        );
        
        DROP TABLE IF EXISTS Unspents;
        
        CREATE TABLE Unspents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tx_id TEXT,
            vout INTEGER,
            balance BIGINT,
            wallet_id INTEGER,
            FOREIGN KEY(wallet_id) REFERENCES Wallets(id)
        );

        INSERT INTO Networks (name, lastScannedBlock) VALUES ("Bitcoin", 0);
        INSERT INTO Networks (name, lastScannedBlock) VALUES ("Ethereum", 0);
        INSERT INTO Networks (name, lastScannedBlock) VALUES ("Tron", 0);
        INSERT INTO Networks (name, lastScannedBlock) VALUES ("Bitcoin Testnet", 0);
        INSERT INTO Networks (name, lastScannedBlock) VALUES ("Ethereum Testnet", 0);
        INSERT INTO Networks (name, lastScannedBlock) VALUES ("Tron Testnet", 0);
        
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id) VALUES ("BTC", "", 8, 1);
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id) VALUES ("ETH", "", 18, 2);
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id, abi, logo_url) VALUES ("ETH_USDT", "${ETH_USDT}", 6, 2, '${ETH_USDT_ABI}', 'https://assets.coingecko.com/coins/images/325/large/Tether-logo.png?1598003707');
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id) VALUES ("TRX", "", 6, 3);
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id, logo_url) VALUES ("TRX_USDT", "${TRX_USDT}", 6, 3, 'https://coin.top/production/logo/usdtlogo.png');
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id) VALUES ("tBTC", "", 8, 4);
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id) VALUES ("tETH", "", 18, 5);
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id, abi, logo_url) VALUES ("tETH_USDT", "${tETH_USDT}", 18, 5, '${tETH_USDT_ABI}', 'https://assets.coingecko.com/coins/images/325/large/Tether-logo.png?1598003707');
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id) VALUES ("tTRX", "", 6, 6);
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id, logo_url) VALUES ("tTRX_USDT", "${tTRX_USDT}", 6, 6, 'https://coin.top/production/logo/usdtlogo.png');
        INSERT INTO Coins (symbol, contract_address, decimal_point, network_id, logo_url) VALUES ("tTRX_USDT2", "${tTRX_USDT2}", 6, 6, 'https://coin.top/production/logo/usdtlogo.png');

        `;
        let sqls = sql.split(";");
        for (let _sql of sqls) {
            _sql = _sql.trim();
            if (_sql) {
                await this.executeSql(_sql.trim());
            }
        }
        return true;
    }

    async executeSql(sql) {
        await this._check();
        let results = await new Promise((resolve, reject) => {
            this.db.transaction(tx => {
                tx.executeSql(sql, [], (_, results) => {
                    resolve(results.rows.raw());
                }, (error) => {
                    reject(error);
                });
            });
        });
        return results;
    }

    async _init() {
        let dbConfig = {
            name: this.name,
            createFromLocation: 1
        }
        let resolve;
        let connected = new Promise(res => resolve = res);
        this.db = openDatabase(dbConfig, () => resolve(true), () => resolve(false));
        await connected;
        if (connected) {
            this.inited = true;
            console.log("Connected to database");
        }
        else {
            throw new Error("Failed to connect to database");
        }
    }

    async _check() {
        if (!this.inited) {
            await this._init();
        }
    }


}

export default new SqliteService();