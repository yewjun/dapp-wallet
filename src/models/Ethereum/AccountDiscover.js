class AccountDiscover {

    constructor() {
        this.EXTERNAL = {};
        this.INTERNAL = {};
        this.balances = {};
    }

}

class PathDiscover {

    constructor() {
        this.addresses = {};
        this.pathChecked = [];
        this.firstUsablePath = "";
    }

}

class AddressDiscover {

    constructor() {
        this.path = "";
        this.transactions = [];
        this.balance = 0;
        this.tokens = {};
    }

    setToken(symbol, tokenDiscover){
        if(!(symbol in this.tokens)){
            this.tokens[symbol] = tokenDiscover;
        }
    }
    
    setPath(path){
        if(path){
            this.path = path;
        }
    }

    setTransactions(transactions){
        if(transactions && transactions.length){
            this.transactions = transactions;
        }
    }

    setBalance(balance){
        if(balance > 0){
            this.balance = balance;
        }
    }

}

class TokenDiscover {

    constructor() {
        this.transactions = [];
        this.balance = 0;
    }

    setTransactions(transactions){
        if(transactions && transactions.length){
            this.transactions = transactions;
        }
    }

    setBalance(balance){
        if(balance > 0){
            this.balance = balance;
        }
    }

}

module.exports.AccountDiscover = AccountDiscover;
module.exports.PathDiscover = PathDiscover;
module.exports.AddressDiscover = AddressDiscover;
module.exports.TokenDiscover = TokenDiscover;