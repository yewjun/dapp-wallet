import * as walletBalance from './walletBalance';
import * as pinType from './pinType';
import * as walletList from './walletList';
import * as selectedNetworkId from './selectedNetworkId';
import * as fiatDeposit from './fiatDeposit';
import * as fiatWithdraw from './fiatWithdraw';

export default {
    ...walletBalance,
    ...pinType,
    ...walletList,
    ...selectedNetworkId,
    ...fiatDeposit,
    ...fiatWithdraw,
}