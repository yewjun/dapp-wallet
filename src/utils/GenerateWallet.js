import AlertUtil from './AlertUtil';
import SqliteService, {WALLET_COIN, ADDRESSES_DETAIL} from "../services/SqliteService";
import {BITCOIN, ETHEREUM} from '../constants/Constants';
import { calcBtcBalance } from './Util';

const ACCOUNT = 251;

async function recoverWallet(bitcoinService) {
    let account = {};
    try{
        account[BITCOIN] = await bitcoinService.recover(ACCOUNT);
        account[BITCOIN] = await bitcoinService.generateRemaining(account[BITCOIN], ACCOUNT);
        return account[BITCOIN];
    }catch(err){
        AlertUtil.showAttention(err.message);
        return false;
    }
}

export async function connectWallet(isNew, bitcoinService, smartBitService, ethereumService){
    let account = {};
    let allAddr = {};
    let sqliteService = new SqliteService();

    if(!isNew){
        try{
            // check and recover existing wallet
            account[BITCOIN] = await recoverWallet(bitcoinService),
            await ethereumService.init(),
            account[ETHEREUM] = await ethereumService.recover(ACCOUNT)
            // await Promise.all([
                // () => {
                //     return new Promise(async(resolve) => {
                //         console.log('doing recover btc')
                //         account[BITCOIN] = await recoverWallet(bitcoinService);
                //         console.log('done recover btc') 
                //         resolve()
                //     })
                // },
                // () => {
                //     return new Promise(async(resolve) => {
                //         console.log('doing eth init')
                //         await ethereumService.init(); 
                //         console.log('done eth init')
                //         console.log('doing eth recover')
                //         account[ETHEREUM] = await ethereumService.recover(ACCOUNT);
                //         console.log('done eth recover')
                //         resolve()
                //     })
                // }
            // ])      
        }catch(err){
            AlertUtil.showAttention(err.message);
            return false;
        }
    }else{
        // generate address for new wallet 
        try{
            account[BITCOIN] = await bitcoinService.generate(ACCOUNT);
        }catch(err){
            AlertUtil.showAttention(err.message);
            return false;
        }
    }

    allAddr[BITCOIN] = bitcoinService.allAddrsDetails;
    account[BITCOIN].balance = calcBtcBalance(allAddr[BITCOIN]);
    
    const coinAddressInString = JSON.stringify(account).replace(/'{1}/g, "''");
    const addressesDetailInString = JSON.stringify(allAddr).replace(/'{1}/g, "''");

    try{
        await sqliteService.updateDB({
            [WALLET_COIN]: coinAddressInString,
            [ADDRESSES_DETAIL]: addressesDetailInString
        })
        let addrsKey = Object.keys(allAddr[BITCOIN]);
        await smartBitService.openAddrsConnection(addrsKey)
        return true;
    }catch(err){
        AlertUtil.showAttention(err.message);
        return false;
    }
}