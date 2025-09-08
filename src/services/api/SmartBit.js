import SqliteService, { ADDRESSES_DETAIL } from '../SqliteService';
const axios = require("axios");

var addressEndpoint;
var broadcastEndpoint;
var transactionEndpoint;

const RANGE_LIMIT = 200;
const LIMIT = 1000;
const STEP_BACK_SECONDS = 0.2;

function sleep(seconds) {
    return new Promise(res => setTimeout(_ => res(), seconds * 1000));
}

function transactionReducer(reduced, current) {
    reduced[current.txid] = current;
    return reduced;
}

function rawTransactionReducer(reduced, current) {
    reduced[current.txid] = current.hex;
    return reduced;
}

function addressReducer(reduced, current) {
    reduced[current.address] = current;
    return reduced;
}

function unspentReducer(reduced, current) {
    if (current.confirmations) {
        let address = current.addresses[0];
        if (!(address in reduced)) {
            reduced[address] = [];
        }
        reduced[address].push(current);
    }
    return reduced;
}

async function _getRawTransactions(obj, transactionId) {
    if (transactionId.length == 0) {
        return obj;
    }
    try {
        let ids = transactionId.splice(0, RANGE_LIMIT);
        let link = transactionEndpoint + ids.join(",") + "," + "/hex";
        console.log("Smartbit: ", link);
        let { data } = await axios.get(link);
        if (data.success) {
            if (transactionId.length) {
                await sleep(STEP_BACK_SECONDS);
                return Object.assign(obj, data.hex.reduce(rawTransactionReducer, obj), await _getRawTransactions(obj, transactionId));
            }
            else {
                return data.hex.reduce(rawTransactionReducer, obj);
            }
        }
        throw new Error(data.error.message);
    }
    catch (error) {
        switch (error.response.status) {
            case 400:
                return _getRawTransactions(obj, transactionId);
        }
        throw new Error(error.message);
    }
}

async function _getTransactions(obj, transactionId) {
    if (transactionId.length == 0) {
        return obj;
    }
    try {
        let ids = transactionId.splice(0, RANGE_LIMIT);
        let link = transactionEndpoint + ids.join(",") + ",";
        console.log("Smartbit: ", link);
        let { data } = await axios.get(link);
        if (data.success) {
            if (transactionId.length) {
                await sleep(STEP_BACK_SECONDS);
                return Object.assign(obj, data.transactions.reduce(transactionReducer, obj), await _getTransactions(obj, transactionId));
            }
            else {
                return data.transactions.reduce(transactionReducer, obj);
            }
        }
        throw new Error(data.error.message);
    }
    catch (error) {
        switch (error.response.status) {
            case 400:
                return _getTransactions(obj, transactionId);
        }
        throw new Error(error.message);
    }
}

async function _getAddressesSummary(obj, addresses) {
    if (addresses.length == 0) {
        return obj;
    }
    let _addresses = addresses.splice(0, RANGE_LIMIT);
    let link = addressEndpoint + _addresses.join(",") + ",";
    try {
        console.log("Smartbit: ", link);
        let { data } = await axios.get(link);
        if (data.success) {
            if (addresses.length) {
                await sleep(STEP_BACK_SECONDS);
                return Object.assign(obj, data.addresses.reduce(addressReducer, obj), await _getAddressesSummary(obj, addresses));
            }
            else {
                return data.addresses.reduce(addressReducer, obj);
            }
        }
        throw new Error(data.error.message);
    }
    catch (error) {
        if(error?.response?.status){
            switch (error.response.status) {
                case 400:  //When address doens't have any transactions, this bug occur only in multiaddress API
                    return _getAddressesSummary(obj, addresses);
            }
        }
        // throw new Error(error.message);
        for(let i=_addresses.length-1; i>=0; i--){
            addresses.unshift(_addresses[i])
        }
        return _getAddressesSummary(obj, addresses);
    }
}

async function _getAddressesUnspent(obj, addresses) {
    if (addresses.length == 0) {
        return obj;
    }
    try {
        let _addresses = addresses.splice(0, RANGE_LIMIT);
        let link = `${addressEndpoint + _addresses.join(",")},/unspent?limit=${LIMIT}`;
        console.log("Smartbit: ", link);
        do {
            let { data } = await axios.get(link);
            if (data.success) {
                link = data.paging.next_link;
                if (link) {
                    data.unspent.reduce(unspentReducer, obj);
                    await sleep(STEP_BACK_SECONDS);
                }
                else {
                    if (addresses.length) {
                        await sleep(STEP_BACK_SECONDS);
                        return Object.assign(obj, data.unspent.reduce(unspentReducer, obj), await _getAddressesUnspent(obj, addresses));
                    }
                    else {
                        return data.unspent.reduce(unspentReducer, obj);
                    }
                }
            }
            else {
                throw new Error(data.error.message);
            }
        }
        while (link);
    }
    catch (error) {
        switch (error.response.status) {
            case 400:
                return _getAddressesUnspent(obj, addresses);
        }
        throw new Error(error.message);
    }
}

function addressTransactionReducer(reduced, current) {
    let inputAddresses = current.inputs.map(input => input.addresses[0]);
    let outputAddresses = current.outputs.map(output => output.addresses[0]);
    let addressesInvolved = new Set(inputAddresses.concat(outputAddresses));
    for (let address of addressesInvolved) {
        if (address in reduced) {
            let isDuplicatedTrx = reduced[address].find(e => e.txid == current.txid);
            if (!isDuplicatedTrx) {
                reduced[address].push(current);
            }
        }
    }
    return reduced;
}

async function _getAddressesTransactions(obj, addresses) {
    if (addresses.length == 0) {
        return obj;
    }
    try {
        let _addresses = addresses.splice(0, RANGE_LIMIT);
        let link = `${addressEndpoint + _addresses.join(",")},/wallet?limit=${LIMIT}`;
        console.log("Smartbit: ", link);
        do {
            let { data } = await axios.get(link);
            if (data.success) {
                let hasTransactions = data.wallet.transactions;
                if (!hasTransactions) {
                    if (addresses.length) {
                        await sleep(STEP_BACK_SECONDS);
                        return await _getAddressesTransactions(obj, addresses);
                    }
                    else {
                        return obj;
                    }
                }
                else {
                    link = data.wallet.transaction_paging.next_link;
                    if (link) {
                        data.wallet.transactions.reduce(addressTransactionReducer, obj);
                        await sleep(STEP_BACK_SECONDS);
                    }
                    else {
                        if (addresses.length) {
                            await sleep(STEP_BACK_SECONDS);
                            return Object.assign(obj, data.wallet.transactions.reduce(addressTransactionReducer, obj), await _getAddressesTransactions(obj, addresses));
                        }
                        else {
                            return data.wallet.transactions.reduce(addressTransactionReducer, obj);
                        }
                    }
                }
            }
            else {
                throw new Error(data.error.message);
            }
        }
        while (link);
    }
    catch (error) {
        switch (error.response.status) {
            case 400:
                return _getAddressesTransactions(obj, addresses);
        }
        throw new Error(error.message);
    }
}

async function _openAddrsConnection(that, addrs) {
    if (addrs.length) {
        addrs.map((addr) => {
            that.wssClient.send(JSON.stringify({ type: "address", address: addr }));
        })
    } else {
        throw new Error("No address found to listen on web socket")
    }
}

async function updateTrxToAddr(msg) {
    let sqliteService = new SqliteService();
    let info = await sqliteService.readDB();
    console.log('wss msg', msg.payload)
    const addrs = info[ADDRESSES_DETAIL].BITCOIN;
    if (Object.keys(addrs).length) {
        let trxInAddrFound = msg.payload.address;
        if (Object.keys(addrs).indexOf(trxInAddrFound)) {
            // bitcoinService.allAddrsDetails[trxInAddrFound].transactions.concat(res.payload.transaction)
            let trxStack = addrs[trxInAddrFound].transactions;
            let resTrx = msg.payload.transaction;
            let resTxid = resTrx.txid;
            let i = trxStack.indexOf(e => e.txid === resTxid);
            if (i) {
                trxStack[i] = resTrx;
            } else {
                trxStack.push(resTrx)
            }
            addrs[trxInAddrFound] = { ...addrs[trxInAddrFound], transactions: trxStack }

            //TODO: wait socket to insert unspent (CONFIRMED block only)
            //TODO: check trx whether is deposit (output have addr means deposit)
            console.log('found: ', addrs)
        }
    }
}

function updateTrxUponNewBlock() { }

class SmartBit {

    constructor(isTestnet) {
        if (isTestnet) {
            transactionEndpoint = "https://testnet-api.smartbit.com.au/v1/blockchain/tx/";
            addressEndpoint = "https://testnet-api.smartbit.com.au/v1/blockchain/address/";
            broadcastEndpoint = "https://testnet-api.smartbit.com.au/v1/blockchain/pushtx";
            websocketEndpoint = "wss://testnet-ws.smartbit.com.au/v1/blockchain"
        }
        else {
            transactionEndpoint = "https://api.smartbit.com.au/v1/blockchain/tx/";
            addressEndpoint = "https://api.smartbit.com.au/v1/blockchain/address/";
            broadcastEndpoint = "https://api.smartbit.com.au/v1/blockchain/pushtx";
            websocketEndpoint = "wss://ws.smartbit.com.au/v1/blockchain"
        }
        this.wssClient = null;
    }

    async broadcast(transactionHex) {
        try {
            let { data } = await axios.post(broadcastEndpoint, {
                hex: transactionHex
            });
            if (data.success) {
                return data.txid;
            }
            throw new Error(data.error.message);
        }
        catch (error) {
            if (error.response) {
                throw new Error(error.response.data.error.message);
            }
            if (error.request) {
                throw new Error(error.request.data.error.message);
            }
            throw new Error(error.message);
        }
    }

    async getAddressesTransactions(...addresses) {
        let obj = {};
        for (let address of addresses) {
            obj[address] = [];
        }
        let addressWithTrxs = await _getAddressesTransactions(obj, addresses);
        Object.keys(addressWithTrxs).forEach(address => {
            if (addressWithTrxs[address].length == 0) {
                delete addressWithTrxs[address];
            }
        });
        return addressWithTrxs;
    }

    async getAddressesUnpent(...addresses) {
        return _getAddressesUnspent({}, addresses);
    }

    async getAddressesSummary(...addresses) {
        return await _getAddressesSummary({}, addresses);
    }

    async getRawTransactions(...transactionId) {
        return await _getRawTransactions({}, transactionId);
    }

    async getTransactions(...transactionId) {
        return await _getTransactions({}, transactionId);
    }

    openAddrsConnection(addrs) {
        // this.addrsList = {...this.addrsList, ...addrs};
        _openAddrsConnection(this, addrs)
    }

    async wssConnect(endpoint = websocketEndpoint) {
        return new Promise((resolve, _) => {
            this.wssClient = new WebSocket(endpoint);
            this.wssClient.onopen = () => {
                console.log('WebSocket Client Connected')
                this.wssClient.send(JSON.stringify({ type: "new-block" }))
                resolve();
            }
            this.wssClient.onmessage = ({ data }) => {
                const msg = JSON.parse(data);
                console.log('wss msg: ', msg)
                if (msg.type === "address") {
                    updateTrxToAddr(msg);
                }
                if (msg.type === 'new-block') {
                    // Check pending txid stack
                    updateTrxUponNewBlock();
                }
            }
            this.wssClient.onerror = (err) => {
                console.log('wss err: ', err)
            }
            this.wssClient.onclose = (closed) => {
                console.log('wss closed: ', closed)
                resolve();
            }
        })
    }
}

module.exports = SmartBit;