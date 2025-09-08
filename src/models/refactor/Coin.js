class Coin {
    constructor(id, symbol, contract_address, network_id, abi, logo_url, decimal_point) {
        this.id = id;
        this.symbol = symbol;
        this.contract_address = contract_address;
        this.network_id = network_id;
        this.abi = abi;
        this.logo_url = logo_url;
        this.decimal_point = decimal_point;
    }
}

export default Coin;