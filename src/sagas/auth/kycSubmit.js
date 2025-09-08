import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';
import AlertUtil from '../../utils/AlertUtil';

const getUserToken = store => store.PROFILE.userToken;

function* kycSubmit({ data }) {
    let userToken = yield select(getUserToken);
    const headers = {
        'Content-Type': 'multipart/form-data',
        "Authorization": `Bearer ${userToken.data}`,
    };
    const formData = new FormData();
    formData.append('name', data.fullName);
    formData.append('ic_passport', data.icPassport);
    formData.append('phone', data.phone);
    formData.append('front_photo', {
        type: 'image/jpg',
        uri: data.frontPhoto,
        name: 'image.jpg',
    });
    formData.append('back_photo', {
        type: 'image/jpg',
        uri: data.backPhoto,
        name: 'image.jpg',
    });
    formData.append('selfie_photo', {
        type: 'image/jpg',
        uri: data.selfiePhoto,
        name: 'image.jpg',
    });

    const { response, error } = yield call(api.kycSubmit, formData, headers);

    if (response) {
        console.log("kyc submit response: ", response)

        yield put(Actions.kycSubmitSuccess(response.data));

    } else {
        if (error.response && error.response.data) {
            AlertUtil.showAttention(error.response.data.message);
        }
        console.log("error: ", error.response)
        yield put(Actions.kycSubmitFail());
    }
}

function* watchKycSubmit() {
    yield takeLatest(Actions.KYC_SUBMIT, kycSubmit);
}

export default function* submit() {
    yield all([fork(watchKycSubmit)]);
}