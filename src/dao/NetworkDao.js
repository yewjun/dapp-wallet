import Network from "../models/refactor/Network";
import DataAccessObject from "./DataAccessObject";

class NetworkDao extends DataAccessObject {

    tableName = "Networks";
    modelTemplate = Network;

    _checkType(type) {
        if (!(type instanceof Network)) {
            throw new Error("Invalid model, expected Network");
        }
    }

}

export default NetworkDao;