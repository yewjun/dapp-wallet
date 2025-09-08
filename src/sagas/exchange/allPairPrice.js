import { takeLatest, call, all, fork, put, select } from 'redux-saga/effects';
import Actions from '../../actions';
import * as api from 'api';

function* allPairPrice() {
    const { response } = yield call(api.allPairPrice);

    if(response != null && response.status === 200){
        let coinList = response.data;
        let filterCoinList = [];
        for(let i = 0; i < coinList.length; i++){
            let coin = coinList[i];
            let symbol = coin.symbol;
            if(symbol.slice(symbol.length - 4) === 'USDT'){
                filterCoinList.push({
                    name: symbol.slice(0, -4),
                    ...coin,
                });
            }
        }
        yield put(Actions.allPairPriceSuccess(filterCoinList));
    }
}

function* watchAllPairPrice() {
    yield takeLatest(Actions.ALL_PAIR_PRICE, allPairPrice);
}

export default function* submit() {
    yield all([fork(watchAllPairPrice)]);
}