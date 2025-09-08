import SqliteService from "./../services/refactor/SqliteService";

function resultMapper(row, modelTemplate) {
    let model = new modelTemplate();
    for (let key in row) {
        model[key] = row[key];
    }
    return model;
}

class DataAccessObject {

    async add(model) {
        this._checkType(model);
        let sql = this._toInsertSql(model);
        return await SqliteService.executeSql(sql);
    }

    async update(model) {
        this._checkType(model);
        let sql = this._toUpdateSql(model);
        return await SqliteService.executeSql(sql);
    }

    async delete(model) {
        this._checkType(model);
        let sql = this._toDeleteSql(model);
        return await SqliteService.executeSql(sql);
    }

    async getAll() {
        return (await SqliteService.executeSql(this._toSelectAllSql())).map(row => resultMapper(row, this.modelTemplate));
    }

    async orConditionalGet(model) {
        return (await SqliteService.executeSql(this._toConditionalSelectSql(model, "OR"))).map(row => resultMapper(row, this.modelTemplate));
    }

    async andConditionalGet(model) {
        return (await SqliteService.executeSql(this._toConditionalSelectSql(model, "AND"))).map(row => resultMapper(row, this.modelTemplate));
    }

    _toConditionalSelectSql(model, operator) {
        return `SELECT * FROM ${this.tableName} WHERE ` + Object.entries(model).map(array => {
            const [column, value] = array;
            return value ? `${column} = "${value}"` : null;
        }).filter(v => v != null).join(` ${operator} `);
    }

    executeSql(sql) {
        return SqliteService.executeSql(sql);
    }

    _toInsertSql(model) {
        delete model.id;
        let columns = Object.keys(model);
        let values = Object.values(model);
        return `INSERT INTO ${this.tableName} (${columns.join(",")}) VALUES(${values.map(e => `"${e}"`).join(",")});`;
    }

    _toUpdateSql(model) {
        let id = model.id;
        delete model.id;
        let sql = `UPDATE ${this.tableName} SET ` + Object.entries(model).map(array => {
            const [column, value] = array;
            return value ? ` ${column} = "${value}"` : null;
        }).filter(v => v != null).join(",") + ` WHERE id = ${id}`;
        model.id = id;
        return sql;
    }

    _toDeleteSql(model) {
        return `DELETE FROM ${this.tableName} WHERE id = ${model.id}`;
    }

    _toSelectAllSql() {
        return `SELECT * FROM ${this.tableName}`;
    }

}

export default DataAccessObject;