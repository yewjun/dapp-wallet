class BtcWithdrawalAddress {
    constructor(address, value) {
        this.address = address;
        this.value = value;
    }
}
class BtcWithdrawDTO {

    constructor() {
        this.withdrawalAddresses = [];
        this.total = 0;
    }

    addWithdrawalAddress(withdrawalAddress) {
        if (!(withdrawalAddress instanceof BtcWithdrawalAddress)) {
            throw new Error("Expected BTC WithdrawalAddress class");
        }
        this.withdrawalAddresses.push(withdrawalAddress);
        this.total += withdrawalAddress.value;
    }

}

module.exports.BtcWithdrawDTO = BtcWithdrawDTO;
module.exports.BtcWithdrawalAddress = BtcWithdrawalAddress;