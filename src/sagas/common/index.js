import {all, fork} from 'redux-saga/effects';
import fiatCurrency from './fiatCurrency';

export default function* exchange() {
    yield all([
        fork(fiatCurrency),
    ])
}