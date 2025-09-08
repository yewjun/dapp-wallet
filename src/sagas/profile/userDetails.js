import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* userDetails() {
    let userToken = yield select(getUserToken);
    const headers = {
        "Authorization": `Bearer ${userToken.data}`
    };

    const { response, error } = yield call(api.userDetails, headers);

    if (response) {
        console.log("userDetails response: ", response.data)

        yield put(Actions.userDetailsSuccess(response.data.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.userDetailsFail());
    }
}

function* watchUserDetails() {
    yield takeLatest(Actions.USER_DETAILS, userDetails);
}

export default function* submit() {
    yield all([fork(watchUserDetails)]);
}