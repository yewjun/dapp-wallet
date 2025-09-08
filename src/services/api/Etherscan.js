const axios = require("axios");
let apiKey = "718ZK1Q6S12KG4Y6QWK3PJA71RVK8GP19F";

function sleep(seconds) {
    return new Promise(res => setTimeout(_ => res(), seconds * 1000));
}
class NotASmartContractException extends Error {
    constructor(message) {
        super(message);
    }
}

function buildAddressTransactionURL(address, isTestnet = false) {
    return isTestnet ?
        `https://api-ropsten.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=10000&sort=asc&apikey=${apiKey}` :
        `https://api.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=10000&sort=asc&apikey=${apiKey}`

}

function buildContractAbiURL(address, isTestnet = false) {
    return isTestnet ?
        `https://api-ropsten.etherscan.io/api?module=contract&action=getabi&address=${address}&apikey=${apiKey}` :
        `https://api.etherscan.io/api?module=contract&action=getabi&address=${address}&apikey=${apiKey}`
}

function _getAddressesTransactions(isTestnet, addresses) {
    let addressTransactions = {};

    function apiRequest(_addresses) {
        _addresses.forEach(address => {
            console.log("Etherscan: Getting transaction for", address);
            axios.get(buildAddressTransactionURL(address, isTestnet)).then(resp => {
                const { data } = resp;
                if (data.status == "0" && data.message == "NOTOK") {
                    console.log(data.result);
                    addresses.push(address);
                }
                else {
                    addressTransactions[address] = {
                        transactions: data.result
                    };
                    if (data.result.length > 0) {
                        console.log("Etherscan: Transaction found for " + address);
                    }
                }
            });
        });
    }
    return new Promise(res => {
        let timer = setInterval(_ => {
            if (addresses.length) {
                apiRequest(addresses.splice(0, 5));
            }
            else {
                clearInterval(timer);
                res(addressTransactions);
            }
        }, 1000);
    });
}
class Etherscan {

    constructor(isTestnet) {
        this.isTestnet = isTestnet;
    }

    async getAddressesTransactions(...addresses) {
        // let addressTransactions = {};
        // return await _getAddressesTransactions(addressTransactions, this.isTestnet, addresses);
        return await _getAddressesTransactions(this.isTestnet, addresses);
    }

    async getContractAbi(address) {
        console.log("Getting ABI for address " + address);
        let retry = false;
        do {
            try {
                let resp = await axios.get(buildContractAbiURL(address, this.isTestnet));
                if (resp.data.status == "1") {
                    return resp.data.result;
                }
                else {
                    throw new NotASmartContractException(resp.data.result);
                }
            }
            catch (error) {
                if (error instanceof NotASmartContractException) {
                    throw error;
                }
                console.error(error);
                retry = true;
                await sleep(1);
            }
        } while (retry);
    }

}

module.exports = Etherscan;