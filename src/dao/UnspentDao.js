import Unspent from "../models/refactor/Unspent";
import DataAccessObject from "./DataAccessObject";

class UnspentDao extends DataAccessObject {

    tableName = "Unspents";
    modelTemplate = Unspent;

    _checkType(type) {
        if (!(type instanceof Unspent)) {
            throw new Error("Invalid model, expected Unspent");
        }
    }

}

export default UnspentDao;