class AddressNode {

    constructor(publicKey, privateKey, privateKeyWIF, redeemScript, address, path) {
        this.publicKey = publicKey;
        this.privateKey = privateKey;
        this.privateKeyWIF = privateKeyWIF;
        this.redeemScript = redeemScript;
        this.address = address;
        this.path = path;
    }

}

module.exports = AddressNode;