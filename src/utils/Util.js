import SqliteService, {ADDRESSES_DETAIL, WALLET_COIN, } from '../services/SqliteService';
import {SMARTBIT_SERVICE, BITCOIN} from '../constants/Constants';

export function shuffleArray(array) {
    return array.sort(() => Math.random() - 0.5);
}

export function roundDown(val, pow = 8) {
    const POW = 10 ** pow;
    let powerValue = val * POW;
    let floorValue = Math.floor(powerValue);
    return floorValue/POW;
}

export function priceFormat(price, decPlaces, thouSeparator, decSeparator) {
    if(price === null || price === '' || isNaN(price)) price = 0;
    var n = Number(price),
    decPlaces = isNaN(decPlaces = Math.abs(decPlaces)) ? 2 : decPlaces,
    decSeparator = decSeparator == undefined ? "." : decSeparator,
    thouSeparator = thouSeparator == undefined ? "," : thouSeparator,
    sign = n < 0 ? "-" : "",
    i = parseInt(n = Math.abs(+n || 0).toFixed(decPlaces)) + "",
    j = (j = i.length) > 3 ? j % 3 : 0;
    return sign + (j ? i.substr(0, j) + thouSeparator : "") + i.substr(j).replace(/(\d{3})(?=\d)/g, "$1" + thouSeparator) + (decPlaces ? decSeparator + Math.abs(n - i).toFixed(decPlaces).slice(2) : "");
};

export function ellipsis(mode, value, len = value.length) {
    if(value.length === len) return value;
    let _subString = value.substring(0,len);
    switch(mode){
        case 1:
            return _subString + ' ...';
        case 2:
            return '... ' + _subString;
        case 3:
            let endFirstIndex = value.length - len - 2;
            let endLastIndex = value.length - 2;
            let endString = value.substring(endFirstIndex,endLastIndex)
            return `${_subString} ... ${endString}`;
        default:
            throw new Error('Ellipsis mode not found');
    }
}

export function calcBtcBalance(trxs) {
    if(Object.values(trxs).length){
        return Object.values(trxs).reduce((acc, current) => {
            return acc + current.unspent.reduce((acc, current) => {
                if(current.value){
                    return acc + (current.value * 1);
                }
                return acc;
            }, 0) 
        }, 0) ;
    }
    return 0;
}

async function getAddressesUnspent(bitcoinAddrs) {
    let smartBitService = global.services[SMARTBIT_SERVICE];
    let addrs = Object.keys(bitcoinAddrs);
    return await smartBitService.getAddressesUnpent(addrs);
}

async function getAddressesTransactions(bitcoinAddrs) {
    let smartBitService = global.services[SMARTBIT_SERVICE];
    let addrs = Object.keys(bitcoinAddrs);
    return await smartBitService.getAddressesTransactions(...addrs)
}

export async function updateBtcUnspentTrx() {
    let sqliteService = new SqliteService();
    let info = await sqliteService.readDB()
    let bitcoinAddrs = info[ADDRESSES_DETAIL][BITCOIN];

    let unspents = await getAddressesUnspent(bitcoinAddrs)
    for(let addr of Object.keys(bitcoinAddrs)){
        bitcoinAddrs[addr].unspent = unspents[addr] ? unspents[addr] : [];
    }

    info[WALLET_COIN][BITCOIN].balance = calcBtcBalance(bitcoinAddrs)
    info[ADDRESSES_DETAIL][BITCOIN] = bitcoinAddrs;

    const coinAddressInString = JSON.stringify(info[WALLET_COIN]).replace(/'{1}/g, "''");
    const addressesDetailInString = JSON.stringify(info[ADDRESSES_DETAIL]).replace(/'{1}/g, "''");
    await sqliteService.updateDB({
        [WALLET_COIN]: coinAddressInString,
        [ADDRESSES_DETAIL]: addressesDetailInString
    })
}

export async function updateBitcoinWallet() {
    let sqliteService = new SqliteService();
    let info = await sqliteService.readDB()
    let bitcoinAddrs = info[ADDRESSES_DETAIL][BITCOIN];

    let unspents = await getAddressesUnspent(bitcoinAddrs)
    let trxs = await getAddressesTransactions(bitcoinAddrs)
    for(let addr of Object.keys(bitcoinAddrs)){
        bitcoinAddrs[addr].unspent = unspents[addr] ? unspents[addr] : [];
        bitcoinAddrs[addr].transactions = trxs[addr] ? trxs[addr] : [];
    }

    info[WALLET_COIN][BITCOIN].balance = calcBtcBalance(bitcoinAddrs)
    info[ADDRESSES_DETAIL][BITCOIN] = bitcoinAddrs;

    const coinAddressInString = JSON.stringify(info[WALLET_COIN]).replace(/'{1}/g, "''");
    const addressesDetailInString = JSON.stringify(info[ADDRESSES_DETAIL]).replace(/'{1}/g, "''");
    await sqliteService.updateDB({
        [WALLET_COIN]: coinAddressInString,
        [ADDRESSES_DETAIL]: addressesDetailInString
    })

    return;
}