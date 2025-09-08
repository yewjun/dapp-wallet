
export const PIN_TYPE = {
    LOGIN: 'login',
    CREATE_WALLET: 'create_wallet',
    IMPORT_WALLET: 'import_wallet',
}

export const BITCOIN_SERVICE = "bitcoinService";
export const ETHEREUM_SERVICE = "ethereumService";
export const TRON_SERVICE = "tronService";
export const SQLITE_SERVICE = "sqliteService";
export const SMARTBIT_SERVICE = "smartBitService";

export const BITCOIN = "BITCOIN";
export const BITCOIN_TESTNET = "BITCOIN TESTNET";
export const SEGWIT = "SEGWIT";
export const LEGACY = "LEGACY";
export const BECH32 = "BECH32";
export const ETHEREUM = "ETHEREUM";
export const ETHEREUM_TESTNET = "ETHEREUM TESTNET";
export const TRON = "TRON";
export const TRON_TESTNET = "TRON TESTNET";

export const ENCRYPTED_SEED = "ENCRYPTED_SEED";
export const CIPHER_PIN = "CIPHER_PIN";

export const COIN_IMAGES = {
    BTC: require('../assets/coins/networkBitcoin.png'),
    ETH: require('../assets/coins/networkEthereum.png'),
    TRON: require('../assets/coins/networkTron.png'),
    LITE: require('../assets/coins/networkLitecoin.png'),
}

export const BTC_MAINNET_EXPLORER = "https://www.blockchain.com/btc/tx";
export const BTC_TESTNET_EXPLORER = "https://live.blockcypher.com/btc-testnet/tx";

export const ETH_MAINNET_EXPLORER = "https://etherscan.io/tx";
export const ETH_TESTNET_EXPLORER = "https://ropsten.etherscan.io/tx";

export const TRON_MAINNET_EXPLORER = "https://tronscan.org/#/transaction";
export const TRON_TESTNET_EXPLORER = "https://nile.tronscan.org/#/transaction";

export default {
    PIN_TYPE
}

// NEW DB TABLES
export const ADDRESS = "ADDRESS";
export const TRANSACTION = "TRANSACTION";
export const WALLET = "WALLET";
export const UNSPENT = "UNSPENT";
export const COIN = "COIN";
export const NETWORK = "NETWORK";


export const REFRESHING_COUNT_DOWN_TIMER = 180; //Seconds