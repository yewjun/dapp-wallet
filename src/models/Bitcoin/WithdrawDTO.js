class WithdrawDTO {

    constructor() {
        this.VIns = [];
        this.VOuts = [];
        this.changeAddress = "";
    }

    addInput(VIn) {
        this.VIns.push(VIn);
    }

    addOutput(VOut) {
        this.VOuts.push(VOut);
    }

    setChangeAddress(changeAddress) {
        this.changeAddress = changeAddress;
    }

}

class VIn {

    constructor(transactionId, index, path) {
        this.transactionId = transactionId;
        this.index = index;
        this.path = path;
    }

}

class VOut {

    constructor(address, value) {
        this.address = address;
        // this.value = Number(value + "e8");
        this.value = value;
    }

}

module.exports.WithdrawDTO = WithdrawDTO;
module.exports.VIn = VIn;
module.exports.VOut = VOut;