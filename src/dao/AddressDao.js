import Address from "../models/refactor/Address";
import DataAccessObject from "./DataAccessObject";

class AddressDao extends DataAccessObject {

    tableName = "Addresses";
    modelTemplate = Address;

    _checkType(type) {
        if (!(type instanceof Address)) {
            throw new Error("Invalid model, expected Address");
        }
    }

}

export default AddressDao;