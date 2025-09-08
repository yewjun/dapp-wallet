const BigNumber = require("bignumber.js");

class EthWithdrawalAddress {
    constructor(address, value) {
        this.address = address;
        this.value = new BigNumber(value);
    }
}
class EthWithdrawDTO {

    constructor() {
        this.fromAddress = "";
        this.withdrawalAddresses = [];
        this.total = new BigNumber("0");
    }

    setFromAddress(fromAddress) {
        this.fromAddress = fromAddress;
    }

    addWithdrawalAddress(withdrawalAddress) {
        if (!(withdrawalAddress instanceof EthWithdrawalAddress)) {
            throw new Error("Expected ETH WithdrawalAddress class");
        }
        this.withdrawalAddresses.push(withdrawalAddress);
        this.total = this.total.plus(withdrawalAddress.value);
    }

}

module.exports.EthWithdrawDTO = EthWithdrawDTO;
module.exports.EthWithdrawalAddress = EthWithdrawalAddress;