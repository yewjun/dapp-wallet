const axios = require("axios");

var transactionEndpoint;
const STEP_BACK_SECONDS = 0.25;

function sleep(seconds) {
    return new Promise(res => setTimeout(_ => res(), seconds * 1000));
}

async function _getRawTransactions(obj, transactionsId) {
    while (transactionsId.length) {
        let id = transactionsId.shift();
        try {
            let { data } = await axios.get(transactionEndpoint + id);
            if (data.status == "success") {
                obj[id] = data.data.tx_hex;
            }
            if (transactionsId.length) {
                await sleep(STEP_BACK_SECONDS);
            }
        }
        catch (error) {
            switch (error.response.status) {
                case 404:
                    return _getRawTransactions(obj, transactionsId);
            }
            throw new Error(error.message);
        }
    }
    return obj;
}

class SoChain {

    constructor(isTestnet) {
        if (isTestnet) {
            transactionEndpoint = "https://sochain.com/api/v2/get_tx/BTCTEST/";
        }
        else {
            transactionEndpoint = "https://sochain.com/api/v2/get_tx/BTC/";
        }
    }

    async getRawTransactions(...transactionsId) {
        return await _getRawTransactions({}, transactionsId);
    }
}

module.exports = SoChain;