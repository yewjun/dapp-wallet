import { all, fork } from 'redux-saga/effects';

import exchange from './exchange';
import auth from './auth';
import wallet from './wallet';
import common from './common';
import profile from './profile';

export default function* home() {
  yield all([
    fork(exchange),
    fork(auth),
    fork(wallet),
    fork(common),
    fork(profile),
  ]);
}
