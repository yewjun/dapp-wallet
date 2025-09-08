import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;
const getLoginRegister = store => store.AUTH.loginRegister;

function* activateAccount({ data }) {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };
    const body = {
        name: data.name,
        birthday: data.birthday,
    };
    const { response, error } = yield call(api.activateAccount, body, headers);

    if (response) {
        let loginRegister = yield select(getLoginRegister);
        loginRegister.data.activated = 'true';
        // console.log("Login Register: ", loginRegister);
        yield put(Actions.loginRegisterSuccess(loginRegister.data));
        yield put(Actions.activateAccountSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.activateAccountFail());
    }
}

function* watchActivateAccount() {
    yield takeLatest(Actions.ACTIVATE_ACCOUNT, activateAccount);
}

export default function* submit() {
    yield all([fork(watchActivateAccount)]);
}