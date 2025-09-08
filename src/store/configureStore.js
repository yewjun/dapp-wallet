import {createLogger} from 'redux-logger';
import {createStore, applyMiddleware} from 'redux';
import {persistStore, persistCombineReducers, createTransform} from 'redux-persist';
import AsyncStorage from '@react-native-community/async-storage';
import createSagaMiddleware from 'redux-saga';
import Flatted from 'flatted';

import reducers from 'reducers';
import sagas from 'sagas';

let store;
let middleware;
const sagaMiddleware = createSagaMiddleware();

export const transformCircular = createTransform(
  (inboundState, key) => Flatted.stringify(inboundState),
  (outboundState, key) => Flatted.parse(outboundState),
)

const config = {
  key: 'root',
  storage: AsyncStorage,
  transforms: [transformCircular]
};

const reducer = persistCombineReducers(config, reducers);

/* global __DEV__ */
if (__DEV__) {
  const excludedActions = [];
  const logger = createLogger({
    collapsed: true,
    predicate: (getState, action) => excludedActions.indexOf(action.type) < 0,
  });
  middleware = applyMiddleware(sagaMiddleware, logger);
} else {
  middleware = applyMiddleware(sagaMiddleware);
}

export const getStore = () => store;

const configureStore = () => {
  store = createStore(reducer, middleware);
  sagaMiddleware.run(sagas);
  const persistor = persistStore(store);
  return {persistor, store};
};

export default configureStore;
