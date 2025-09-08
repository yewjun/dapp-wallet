import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* fiatWithdraw({ data }) {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };

    let body = {
        amount: data.amount,
        bank: data.bank,
        account: data.account,
    }

    const { response, error } = yield call(api.fiatWithdraw, body, headers);

    if (response) {
        console.log("fiatWithdraw response: ", response)

        yield put(Actions.fiatWithdrawSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.fiatWithdrawFail());
    }
}

function* watchFiatWithdraw() {
    yield takeLatest(Actions.FIAT_WITHDRAW, fiatWithdraw);
}

export default function* submit() {
    yield all([fork(watchFiatWithdraw)]);
}