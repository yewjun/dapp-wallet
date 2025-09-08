import { openDatabase } from 'react-native-sqlite-storage';

const DB_NAME = "db-banq.db";
export const DB_TABLE = "user";
export const ID = "id";
export const ENCRYPTED_SEED = "encrypted_seed";
export const HASH_SEED = "hash_seed";
export const WALLET_COIN = "wallet_coin";
export const ADDRESSES_DETAIL = "addresses_detail";
export const TRXS = "processing_transactions";
const FIELDS = 'fields';
const VALUES = 'values';

export const TABLE_COLUMN = {
    [ID]: 'INTEGER PRIMARY KEY AUTOINCREMENT',
    [ENCRYPTED_SEED]: 'VARCHAR(255)',
    [HASH_SEED]: 'VARCHAR(255)',
    [WALLET_COIN]: 'VARCHAR(255)',
    [ADDRESSES_DETAIL]: 'VARCHAR(255)',
    [TRXS]: 'VARCHAR(255)',
}

export const DEFAULT_COLUMN = {
    [ENCRYPTED_SEED]: '',
    [HASH_SEED]: '',
    [WALLET_COIN]: '{}',
    [ADDRESSES_DETAIL]: '{}',
    [TRXS]: '{}'
}

function getDB(dbName) {
    return openDatabase(
        {
            name: dbName, 
            createFromLocation: 1
        }, 
        ()=>{console.log(`Connected to ${dbName}`)}, 
        ()=>{throw new Error(`Sqlite Databse ${dbName} not found`)}
    )
}

function executeSQL(db, statement, callback) {
    try{
        return db.transaction((tx) => {
            tx.executeSql(
                statement,
                [],
                (_, results) => {
                    let temp = [];
                    for (let i = 0; i < results.rows.length; ++i)
                        temp.push(results.rows.item(i));
                    if(callback) callback(temp.length? temp : null);
                }
            )
        }, retError)
    }catch(err){
        console.log(err)
    }
}

function createTableStatement(columns) {
    let statement = '';
    for(const [key, value] of Object.entries(columns)){
        if(statement){
            statement += ', '
        }
        statement += `${key} ${value}`;
    }

    return statement;
}

function createInsertInput(input) {
    let statement = {[FIELDS]: '', [VALUES]: ''};
    for(const [field, value] of Object.entries(input)){
        statement[FIELDS] ? statement[FIELDS] += `, ${field}` : statement[FIELDS] += field;
        statement[VALUES] ? statement[VALUES] += `, '${value}'` : statement[VALUES] += `'${value}'`;
    }
    return statement;
}

function createUpdateInput(input) {
    let statement = '';
    for(const [key, value] of Object.entries(input)){
        if(statement){
            statement += ', '
        }
        statement += `${key}='${value}'`;
    }

    return statement;
}

function retError(err) {
    const {message} = err;
    console.log(message)
    throw new Error(`${message}`);
}

function formatData(data) {
    if(data && data.length){
        let target = data[0];
        return {
            ...target,
            [WALLET_COIN]: JSON.parse(target[WALLET_COIN]),
            [ADDRESSES_DETAIL]: JSON.parse(target[ADDRESSES_DETAIL]),
            [TRXS]: JSON.parse(target[TRXS]),
        }
    }
    return null;
}

function validateInput(data) {
    if(!data){
        throw new Error("No value to add")
    }

    for(const [key, value] of Object.entries(data)){
        if(Object.keys(TABLE_COLUMN).indexOf(key) <= -1){
           throw new Error(`${key} key is not found in table column`)
        }
        if(!(typeof value === 'string' || value instanceof String)){
            throw new Error(`value must be string`)
        }
        if((key === WALLET_COIN || key === ADDRESSES_DETAIL || key === TRXS) && typeof JSON.parse(value) !== 'object'){
            throw new Error(`address value must be JSON string`)
        }
    }
}

class SqliteService {
    constructor(dbName = DB_NAME){
        this.dbName = dbName;
        this.db = getDB(dbName);
        this.dbInfo = null;
    }

    async readDB() {
        const READ_QUERY = `SELECT * FROM ${DB_TABLE}`;
        return new Promise((resolve, _) => {
            executeSQL(this.db, READ_QUERY, (data)=> {
                const info = formatData(data);
                this.dbInfo = info;
                resolve(info);
            })
        });
    }

    async createDB(columns = TABLE_COLUMN) {
        let statement = createTableStatement(columns);
        const CREATE_QUERY = `CREATE TABLE IF NOT EXISTS ${DB_TABLE} (${statement})`;
        executeSQL(this.db, CREATE_QUERY);
        return await this.readDB();
    }

    dropDB(tableName = DB_TABLE) {
        const DROP_QUERY = `DROP TABLE ${tableName}`;
        executeSQL(this.db, DROP_QUERY);
    }


    async addDB(data) {
        validateInput(data);
        let input = createInsertInput(data);
        const INSERT_QUERY = `INSERT INTO ${DB_TABLE} (${input[FIELDS]}) VALUES (${input[VALUES]})`;
        executeSQL(this.db, INSERT_QUERY);
        await this.readDB();
    }

    async updateDB(data, id = 1) {
        validateInput(data);
        let value = createUpdateInput(data);
        const UPDATE_QUERY = `UPDATE ${DB_TABLE} set ${value} where id=${id}`;
        executeSQL(this.db, UPDATE_QUERY);
        await this.readDB();
    }
}

export default SqliteService;