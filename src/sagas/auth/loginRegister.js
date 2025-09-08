import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';
import moment from 'moment';

function* loginRegister({ data }) {
    let body = {
        email: data.email,
        password: data.password,
    }
    const { response, error } = yield call(api.loginRegister, body);

    if (response) {

        let token = response.data.token;
        let date = moment();
        yield put(Actions.userToken({ token, date }))
        yield put(Actions.loginRegisterSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.loginRegisterFail());
    }
}

function* watchLoginRegister() {
    yield takeLatest(Actions.LOGIN_REGISTER, loginRegister);
}

export default function* submit() {
    yield all([fork(watchLoginRegister)]);
}