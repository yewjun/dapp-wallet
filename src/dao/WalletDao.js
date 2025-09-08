import Wallet from "../models/refactor/Wallet";
import DataAccessObject from "./DataAccessObject";

class WalletDao extends DataAccessObject {

    tableName = "Wallets";
    modelTemplate = Wallet;

    _checkType(type) {
        if (!(type instanceof Wallet)) {
            throw new Error("Invalid model, expected Wallet");
        }
    }

}

export default WalletDao;