class Unspent {
    constructor(id, tx_id, vout, balance, wallet_id) {
        this.id = id;
        this.tx_id = tx_id;
        this.vout = vout;
        this.balance = balance;
        this.wallet_id = wallet_id;
    }
}

export default Unspent;