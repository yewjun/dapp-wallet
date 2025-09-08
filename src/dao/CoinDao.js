import Coin from "../models/refactor/Coin";
import DataAccessObject from "./DataAccessObject";

class CoinDao extends DataAccessObject {

    tableName = "Coins";
    modelTemplate = Coin;

    _checkType(type) {
        if (!(type instanceof Coin)) {
            throw new Error("Invalid model, expected Coin");
        }
    }

}

export default CoinDao;