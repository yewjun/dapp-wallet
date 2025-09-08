
let TronWeb = require('tronweb')
let axios = require('axios')

const tronWeb = new TronWeb({
    fullHost: 'https://api.nileex.io',
})
// const base = "https://api.trongrid.io"
const base = "https://api.nileex.io"

async function validateaddress(address){
    //   url: 'https://api.trongrid.io/wallet/generateaddress' //mainet
    var url = `${base}/wallet/validateaddress` // testnet
    option = {
        "address":address, 
    }
    var call = await axios.post(url,option)
    console.log(call.data,'call.data')
    return call.data;
}
async function hexToString(address){
    let res = await tronWeb.address.fromHex(address)
    return res;
}

async function StringToHex(address){
    let res = await tronWeb.address.toHex(address)
    // console.log(res)
    return res;
}
function HextoAsc(str){
    var str = tronWeb.toAscii(str)
    console.log(str.slice(10,str.length))
    return str;
}

async function sendTRC(from,to,key,amount,id){
    try{
        let Famount = await toSun(amount)
        let res = await tronWeb.transactionBuilder.sendToken(to, Famount, id, from, 1)
        delete res.visible
        delete res.raw_data_hex
        let result = await tronWeb.trx.sign(res,key)
        let send =await tronWeb.trx.sendRawTransaction(result);
        return send;
    }
    catch(err){
        return err;
    } 
}

async function freezeBalance(address,amount,duration,resource,key){
    //   url: 'https://api.trongrid.io/wallet/generateaddress' //mainet
    var url = `${base}/wallet/freezebalance` // testnet
    option = {
        "owner_address":address,
        "frozen_balance": amount,
        "frozen_duration": duration,
        "resource":resource, 
    }
    var call = await axios.post(url,option)
    delete call.data.visible
    delete call.data.raw_data_hex
    if(call.data.Error){
        return call.data.Error;
    }else{
        let result = await tronWeb.trx.sign(call.data,key)
        let send =await tronWeb.trx.sendRawTransaction(result);
        return send;
    }
}

async function unfreezeBalance(address,resource,key){
    //   url: 'https://api.trongrid.io/wallet/generateaddress' //mainet
    var url = `${base}/wallet/unfreezebalance` // testnet
    option = {
        "owner_address":address,
        "resource":resource, 
    }
    var call = await axios.post(url,option)
    delete call.data.visible
    delete call.data.raw_data_hex
    if(call.data.Error){
        return call.data.Error;
    }else{
        let result = await tronWeb.trx.sign(call.data,key)
        let send =await tronWeb.trx.sendRawTransaction(result);
        return send;
    }
}



async function getAccountNet1(address){
    try{
        var call = await tronWeb.trx.getAccount(address);
        let ret ={"code":1,"ret":call}
        return ret;
    }
    catch(err){
        console.log(err)
        let ret ={"code":-1,"ret":err}
        return ret
    }   
}

async function sendTron(from,to,key,amount){ 
    try{
        console.log(from,to ,amount,key)
        let Famount = await toSun(amount)
        const tradeobj = await tronWeb.transactionBuilder.sendTrx(to, Famount,from);
        console.log(tradeobj)
        const signedtxn = await tronWeb.trx.sign(tradeobj, key);
        const receipt = await tronWeb.trx.sendRawTransaction(signedtxn);
        return(receipt)
    }   
    catch(err) {
        console.log(err)
    }
}
async function toSun(amount){
    let data = await TronWeb.toSun(amount)
    return Number(data);
}
async function fromSun(amount){
    let data = await TronWeb.fromSun(amount)
    console.log(data,amount)
    return Number(data);
}
async function getTransaction(txid){
    const tronWeb = new TronWeb({
        fullHost: 'https://api.nileex.io',
    })
    
    let data = tronWeb.trx.getTransaction(txid)
    console.log(data)
    return data;
    
}
async function getTransaction2(address){
    var url = `${base}/v1/accounts/${address}/transactions` // testnet
    var call = await axios.get(url)
    return call.data.data;
}

async function getTransaction3(address){
    //   url: 'https://api.trongrid.io/wallet/generateaddress' //mainet
    var url = `${base}/v1/contracts/${address}/events` // testnet
    var qs = {only_confirmed: 'true',limit:10}
    option = {
        params:  qs
    }
    var call = await axios.get(url,option)
    
    var page = 0
    let ret = {0:call.data.data}
    while(call.data.meta.fingerprint){
        qs.fingerprint=call.data.meta.fingerprint
        option = {
            params:  qs
        }
        call  = await axios.get(url,option)
        page++
        ret[page] = call.data.data
    }
    ret.page = page
    return ret;
}

let abi = [{"constant":true,"inputs":[],"name":"supply","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"name","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"spender","type":"address"},{"name":"tokens","type":"uint256"}],"name":"approve","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[],"name":"totalSupply","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"from","type":"address"},{"name":"to","type":"address"},{"name":"tokens","type":"uint256"}],"name":"transferFrom","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"","type":"address"}],"name":"balances","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"decimals","outputs":[{"name":"","type":"uint8"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"founder","outputs":[{"name":"","type":"address"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[{"name":"tokenOwner","type":"address"}],"name":"balanceOf","outputs":[{"name":"balance","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":true,"inputs":[],"name":"symbol","outputs":[{"name":"","type":"string"}],"payable":false,"stateMutability":"view","type":"function"},{"constant":false,"inputs":[{"name":"to","type":"address"},{"name":"tokens","type":"uint256"}],"name":"transfer","outputs":[{"name":"success","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},{"constant":true,"inputs":[{"name":"tokenOwner","type":"address"},{"name":"spender","type":"address"}],"name":"allowance","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},{"inputs":[],"payable":false,"stateMutability":"nonpayable","type":"constructor"},{"payable":true,"stateMutability":"payable","type":"fallback"},{"anonymous":false,"inputs":[{"indexed":true,"name":"from","type":"address"},{"indexed":true,"name":"to","type":"address"},{"indexed":false,"name":"tokens","type":"uint256"}],"name":"Transfer","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"name":"tokenOwner","type":"address"},{"indexed":true,"name":"spender","type":"address"},{"indexed":false,"name":"tokens","type":"uint256"}],"name":"Approval","type":"event"}]
abi = JSON.stringify(abi)
abi = JSON.parse(abi)
let code = "60c0604052600660808190527f534e49504552000000000000000000000000000000000000000000000000000060a090815261003e91600091906100fa565b506040805180820190915260038082527f4b415200000000000000000000000000000000000000000000000000000000006020909201918252610083916001916100fa565b506002805460ff1916601217905534801561009d57600080fd5b50d380156100aa57600080fd5b50d280156100b757600080fd5b506a52b7d2dcc80cd2e4000000600381905560048054600160a060020a031916331790819055600160a060020a0316600090815260056020526040902055610195565b828054600181600116156101000203166002900490600052602060002090601f016020900481019282601f1061013b57805160ff1916838001178555610168565b82800160010185558215610168579182015b8281111561016857825182559160200191906001019061014d565b50610174929150610178565b5090565b61019291905b80821115610174576000815560010161017e565b90565b610769806101a46000396000f3006080604052600436106100a05763ffffffff60e060020a600035041663047fc9aa81146100a557806306fdde03146100e6578063095ea7b31461018a57806318160ddd146101dc57806323b872dd1461020b57806327e235e31461024f578063313ce5671461028a5780634d853ee5146102cf57806370a082311461031a57806395d89b4114610355578063a9059cbb14610384578063dd62ed3e146103c2575b600080fd5b3480156100b157600080fd5b50d380156100be57600080fd5b50d280156100cb57600080fd5b506100d4610403565b60408051918252519081900360200190f35b3480156100f257600080fd5b50d380156100ff57600080fd5b50d2801561010c57600080fd5b50610115610409565b6040805160208082528351818301528351919283929083019185019080838360005b8381101561014f578181015183820152602001610137565b50505050905090810190601f16801561017c5780820380516001836020036101000a031916815260200191505b509250505060405180910390f35b34801561019657600080fd5b50d380156101a357600080fd5b50d280156101b057600080fd5b506101c8600160a060020a0360043516602435610497565b604080519115158252519081900360200190f35b3480156101e857600080fd5b50d380156101f557600080fd5b50d2801561020257600080fd5b506100d46104fd565b34801561021757600080fd5b50d3801561022457600080fd5b50d2801561023157600080fd5b506101c8600160a060020a0360043581169060243516604435610503565b34801561025b57600080fd5b50d3801561026857600080fd5b50d2801561027557600080fd5b506100d4600160a060020a03600435166105d0565b34801561029657600080fd5b50d380156102a357600080fd5b50d280156102b057600080fd5b506102b96105e2565b6040805160ff9092168252519081900360200190f35b3480156102db57600080fd5b50d380156102e857600080fd5b50d280156102f557600080fd5b506102fe6105eb565b60408051600160a060020a039092168252519081900360200190f35b34801561032657600080fd5b50d3801561033357600080fd5b50d2801561034057600080fd5b506100d4600160a060020a03600435166105fa565b34801561036157600080fd5b50d3801561036e57600080fd5b50d2801561037b57600080fd5b50610115610615565b34801561039057600080fd5b50d3801561039d57600080fd5b50d280156103aa57600080fd5b506101c8600160a060020a036004351660243561066f565b3480156103ce57600080fd5b50d380156103db57600080fd5b50d280156103e857600080fd5b506100d4600160a060020a03600435811690602435166106f2565b60035481565b6000805460408051602060026001851615610100026000190190941693909304601f8101849004840282018401909252818152929183018282801561048f5780601f106104645761010080835404028352916020019161048f565b820191906000526020600020905b81548152906001019060200180831161047257829003601f168201915b505050505081565b336000818152600660209081526040808320600160a060020a038716808552908352818420869055815186815291519394909390927f8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925928290030190a350600192915050565b60035490565b600160a060020a038316600090815260066020908152604080832033845290915281205482111561053357600080fd5b600160a060020a03841660009081526005602052604090205482111561055857600080fd5b600160a060020a03808516600081815260056020908152604080832080548890039055938716808352848320805488019055838352600682528483203384528252918490208054879003905583518681529351919360008051602061071e833981519152929081900390910190a35060019392505050565b60056020526000908152604090205481565b60025460ff1681565b600454600160a060020a031681565b600160a060020a031660009081526005602052604090205490565b60018054604080516020600284861615610100026000190190941693909304601f8101849004840282018401909252818152929183018282801561048f5780601f106104645761010080835404028352916020019161048f565b33600090815260056020526040812054821180159061068e5750600082115b151561069957600080fd5b600160a060020a03831660008181526005602090815260408083208054870190553380845292819020805487900390558051868152905160008051602061071e833981519152929181900390910190a350600192915050565b600160a060020a039182166000908152600660209081526040808320939094168252919091522054905600ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3efa165627a7a723058208d9145fe9aff4b909247ea765b39bbdc3b50960507f2aecc2ad7bd3d369295610029";

async function call_contract(smart_constract,to,amount,prvk) {
    let tronweb = new TronWeb({
        fullHost: 'https://api.nileex.io',
        privateKey: prvk
    })
    let contractInstance = await tronweb.contract().at(smart_constract);
    let decimai = await contractInstance.decimals().call();
    amount = amount*Math.pow(10,decimai-6)
    amount = amount.toLocaleString('fullwide', {useGrouping:false})
    let send = await contractInstance.transfer(to,amount).send()
    console.log(send)
    return send;
}
async function checkDecimal(smart_constract){
    let contractInstance = await tronWeb.contract().at(smart_constract);
    let decimai = await contractInstance.decimals().call();
    return decimai;
}
async function checkBalance(smart_constract,address){
    let contractInstance = await tronWeb.contract().at(smart_constract);
    let balance = await contractInstance.balanceOf(address).call();
    return balance;
}
async function Big_decimal(amount){
    let amount_de = await tronWeb.toDecimal(amount);
    return amount_de;
}

async function buyToken(){
    let res = await tronWeb.transactionBuilder.purchaseToken("41ba9b1a84e1299a20a51a2c73b2fcace0b0d9e62c", "1000189", 1000, "41571276c95d0a96529a6df65fea9c4a213dac6d27", 1);
    console.log(res)
    return;
}

async function get_contract() {
    let res = await tronWeb.trx.getContract("415ed61a8ba7532fea53cc3f682935d56e68840b69");
    console.log(res)
    return;
  }

async function getAddress(txid) {
    // let res = await tronWeb.trx.getTransactionsFromAddress("TYvRCfFk7g6NMZJZPXByp73nZ4xei2pFP6", 30, 1);
    var url = `${base}/v1/transactions/${txid}/events`// testnet
    option = {
        "qs": {"only_confirmed": 'true',"order_by":"block_timestamp, desc"}
    }
    var call = await axios.get(url,option)
    let t = call.data.data[0]
    return t;
}