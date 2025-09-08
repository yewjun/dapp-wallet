import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* fiatDeposit({ data }) {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };

    let body = {
        amount: data.amount,
        bank_id: data.bank_id,
        reference_number: data.reference_number,
        fiat_id: data.fiat_id,
    }

    const { response, error } = yield call(api.fiatDeposit, body, headers);

    if (response) {
        console.log("fiatDeposit response: ", response)

        yield put(Actions.fiatDepositSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.fiatDepositFail());
    }
}

function* watchFiatDeposit() {
    yield takeLatest(Actions.FIAT_DEPOSIT, fiatDeposit);
}

export default function* submit() {
    yield all([fork(watchFiatDeposit)]);
}