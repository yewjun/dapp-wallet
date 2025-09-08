import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* logout() {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };

    const { response, error } = yield call(api.logout, headers);

    if (response) {
        console.log("logout response: ", response)

        yield put(Actions.logoutSuccess(response.data));

    } else {
        // if (error.response && error.response.data) {
        //     AlertUtil.showAttention(error.response.data.message);
        // }
        console.log("error: ", error.response)
        yield put(Actions.logoutFail());
    }
}

function* watchLogout() {
    yield takeLatest(Actions.LOGOUT, logout);
}

export default function* submit() {
    yield all([fork(watchLogout)]);
}