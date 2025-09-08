class AccountDiscover {

    constructor() {
        this.BECH32 = {
            EXTERNAL: {}, INTERNAL: {}
        };
        this.SEGWIT = {
            EXTERNAL: {}, INTERNAL: {}
        };
        this.LEGACY = {
            EXTERNAL: {}, INTERNAL: {}
        };
    }

}

class PathDiscover {

    constructor() {
        this.addresses = [];
        this.pathChecked = [];
        this.firstUsablePath = "";
    }

}

class AddressDiscover {

    constructor() {
        this.path = "";
        this.transactions = [];
        this.unspent = [];
    }

}

module.exports.AccountDiscover = AccountDiscover;
module.exports.PathDiscover = PathDiscover;
module.exports.AddressDiscover = AddressDiscover;