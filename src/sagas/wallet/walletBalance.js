import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* walletBalance() {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };

    const { response, error } = yield call(api.walletBalance, headers);

    if (response) {
        console.log("walletBalance response: ", response)

        yield put(Actions.walletBalanceSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.walletBalanceFail());
    }
}

function* watchWalletBalance() {
    yield takeLatest(Actions.WALLET_BALANCE, walletBalance);
}

export default function* submit() {
    yield all([fork(watchWalletBalance)]);
}