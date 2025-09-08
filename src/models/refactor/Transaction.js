class Transaction {

    constructor(id, tx_id, amount, type, opponent_address, datetime, wallet_id, coin_id, address_id) {
        this.id = id;
        this.tx_id = tx_id;
        this.amount = amount;
        this.type = type;
        this.opponent_address = opponent_address;
        this.datetime = datetime;
        this.wallet_id = wallet_id;
        this.coin_id = coin_id;
        this.address_id = address_id;
    }

}

export default Transaction;