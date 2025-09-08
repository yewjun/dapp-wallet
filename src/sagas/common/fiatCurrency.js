import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

function* fiatCurrency({data}) {
    let params = '';
    if(data.showBank) params = `bank=true`;
    const { response, error } = yield call(api.fiatCurrency, params);

    if (response) {
        yield put(Actions.fiatCurrencySuccess(response.data.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        yield put(Actions.fiatCurrencyFail());
    }
}

function* watchFiatCurrency() {
    yield takeLatest(Actions.FIAT_CURRENCY, fiatCurrency);
}

export default function* submit() {
    yield all([fork(watchFiatCurrency)]);
}