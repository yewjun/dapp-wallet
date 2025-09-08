import { combineReducers } from 'redux';

import walletBalance from './walletBalance';
import pinType from './pinType';
import walletList from './walletList';
import selectedNetworkId from './selectedNetworkId';
import fiatDeposit from './fiatDeposit';
import fiatWithdraw from './fiatWithdraw';

export default combineReducers({
    walletBalance,
    pinType,
    walletList,
    selectedNetworkId,
    fiatDeposit,
    fiatWithdraw,
})