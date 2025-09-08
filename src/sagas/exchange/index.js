import {all, fork} from 'redux-saga/effects';
import allPairPrice from './allPairPrice';

export default function* exchange() {
    yield all([
        fork(allPairPrice),
    ])
}