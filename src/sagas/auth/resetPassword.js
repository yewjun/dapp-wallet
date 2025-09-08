import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

function* resetPassword({ data }) {
    let body = {
        email: data.email,
    }
    const { response, error } = yield call(api.resetPassword, body);

    if (response) {
        yield put(Actions.resetPasswordSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.resetPasswordFail());
    }
}

function* watchResetPassword() {
    yield takeLatest(Actions.RESET_PASSWORD, resetPassword);
}

export default function* submit() {
    yield all([fork(watchResetPassword)]);
}