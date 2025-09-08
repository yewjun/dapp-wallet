import axios from 'axios';

function getAddressAccountInfo(api, addr) {
    return `${api}/api/account?address=${addr}`
}

function getAddressTransactionURL(api, addr) {
    return `${api}/api/transaction?sort=-timestamp&count=true&limit=50&start=0&address=${addr}`
    // if(global.isTestnet) return `${TronService.api}/api/transaction?sort=-timestamp&count=true&limit=20&start=0&address=TDY3uvpgYzZoLksDpArbGhyKjde3zFTJDE`
}

function getTokenTransactionURL(api, contractAddr, addr) {
    return `${api}/api/token_trc20/transfers?limit=50&start=0&contract_address=${contractAddr}&relatedAddress=${addr}`
}

function _getTransactionIdInfo(api, txid) {
    return `${api}/api/transaction-info?hash=${txid}`
}

function getContractInfo(api, contract) {
    return `${api}/api/contract?contract=${contract}`
}

function getTokenBalance(api, contract , address) {
    return `${api}/api/token_trc20/holders?contract_address=${contract}&holder_address=${address}`
}
class Tronscan {
    
    static mainnetAPI = 'https://apilist.tronscan.org';
    static testnetAPI = 'https://nileapi.tronscan.org';

    constructor(isTestnet) {
        this.api = isTestnet ? Tronscan.testnetAPI : Tronscan.mainnetAPI;
    }

    async getTokenAddressesTransactions(trcToken, ...addresses) {
        let addressWithTokenTransaction = {};
        await Promise.all(addresses.map(async addr => {
            let transactions = [];
            await Promise.all(trcToken.map(async token => {
                try{
                    let apiContract = getTokenTransactionURL(this.api, token.contract_address, addr)
                    let {data} = await axios.get(apiContract)
                    if(data.token_transfers.length){
                        console.log(`Found TRON contract ${token.contract_address} transactions in address ${addr}`)
                        data.token_transfers.forEach(trx => {trx.coinId = token.id})
                        transactions = transactions.concat(data.token_transfers);
                        return;
                    }
                }catch(err){
                    // TODO handle failed to call
                    throw new Error(`Failed to get Tron contract transactions with message ${err.message}`);
                }
            }))
            if(transactions.length) addressWithTokenTransaction[addr] = transactions;
        }))
        return addressWithTokenTransaction;
    }

    async getTrxAddressesTransactions(coinId, ...addresses) {
        let addressWithTrxTransaction = {};
        await Promise.all(addresses.map(async addr => {
            try{
                let link = getAddressTransactionURL(this.api, addr);
                let {data} = await axios.get(link)
                if(data.data.length){
                    console.log(`Found TRON address ${addr} with transactions`)
                    data.data.forEach(trx => {trx.coinId = coinId})
                    addressWithTrxTransaction[addr] = data.data;
                    return;
                }
            }catch(err){
                // TODO handle failed to call
                throw new Error(`Failed to get Tron transactions with message ${err.message}`);
            }
        }))
        return addressWithTrxTransaction;
    }

    async getTransactionIdInfo(txid) {
        try{
            let {data} = await axios.get(_getTransactionIdInfo(this.api, txid))
            if(data.contractRet === "SUCCESS") return 1;
            return 0;
        }catch(err){
            throw new Error(err.message);
        }
    }

    async getAccountTrxBalance(addr) {
        try{
            let {data} = await axios.get(getAddressAccountInfo(this.api, addr))
            return data.balance;
        }catch(err){
            throw new Error(err.message);
        }
    }

    async getContractDetail(contract) {
        try{
            console.log(getContractInfo(this.api, contract))
            let {data} = await axios.get(getContractInfo(this.api, contract))
            return data;
        }catch(err){
            throw new Error(err.message);
        }
    }

    async getTokenBalances(contract,addr) {
        try{
            let {data} = await axios.get(getTokenBalance(this.api, contract,addr))
            if(data.trc20_tokens === 0 ){
                return 0;
            }
            
            return data.trc20_tokens[0].balance;
        }catch(err){
            throw new Error(err.message);
        }
    }

    async getSingleTokenTransaction(contract,addr) {
        try{
            let apiContract = getTokenTransactionURL(this.api, contract, addr)
            let {data} = await axios.get(apiContract)
            if(data.token_transfers.length){
                console.log(`Found TRON contract ${token.contract_address} transactions in address ${addr}`)
                data.token_transfers.forEach(trx => {trx.coinId = token.id})
                transactions = transactions.concat(data.token_transfers);
                return transactions;
            }
        }catch(err){
            // TODO handle failed to call
            throw new Error(`Failed to get Tron contract transactions with message ${err.message}`);
        }
    }

}

export default Tronscan;