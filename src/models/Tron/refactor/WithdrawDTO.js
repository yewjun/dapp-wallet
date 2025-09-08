export class TrxWithdrawalAddress {
    constructor(address, value) {
        this.address = address;
        this.value = value;
    }
}

export class TrxWithdrawDTO {
    constructor() {
        this.fromAddress = "";
        this.withdrawalAddresses = [];
        this.amount = 0;
    }

    setFromAddress(fromAddress) {
        this.fromAddress = fromAddress;
    }

    addWithdrawalAddress(withdrawalAddress) {
        if (!(withdrawalAddress instanceof TrxWithdrawalAddress)) {
            throw new Error("Expected TRX WithdrawalAddress class");
        }
        this.withdrawalAddresses.push(withdrawalAddress);
        this.amount += withdrawalAddress.value;
    }
}