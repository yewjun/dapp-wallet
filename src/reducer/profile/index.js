import { combineReducers } from 'redux';

import userToken from './userToken';
import userDetails from './userDetails';

export default combineReducers({
    userToken,
    userDetails,
})