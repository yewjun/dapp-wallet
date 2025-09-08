import Transaction from "../models/refactor/Transaction";
import DataAccessObject from "./DataAccessObject";

class TransactionDao extends DataAccessObject {

    tableName = "Transactions";
    modelTemplate = Transaction;

    _checkType(type) {
        if (!(type instanceof Transaction)) {
            throw new Error("Invalid model, expected Transaction");
        }
    }

}

export default TransactionDao;