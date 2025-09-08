class AddressNode {

    constructor(publicKey, privateKey, address, path) {
        this.publicKey = publicKey;
        this.privateKey = privateKey;
        this.address = address;
        this.path = path;
    }

}

module.exports = AddressNode;