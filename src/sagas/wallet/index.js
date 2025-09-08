import { all, fork } from 'redux-saga/effects';
import walletBalance from './walletBalance';
import fiatDeposit from './fiatDeposit';
import fiatWithdraw from './fiatWithdraw';

export default function* wallet() {
    yield all([
        fork(walletBalance),
        fork(fiatDeposit),
        fork(fiatWithdraw),
    ])
}