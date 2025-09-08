import { all, fork } from 'redux-saga/effects';
import userDetails from './userDetails';

export default function* profile() {
    yield all([
        fork(userDetails),
    ])
}