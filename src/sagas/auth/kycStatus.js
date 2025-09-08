import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* kycStatus() {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };
    const { response, error } = yield call(api.kycStatus, headers);

    if (response) {
        console.log("kyc status response: ", response)

        yield put(Actions.kycStatusSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.kycStatusFail());
    }
}

function* watchKycStatus() {
    yield takeLatest(Actions.KYC_STATUS, kycStatus);
}

export default function* submit() {
    yield all([fork(watchKycStatus)]);
}