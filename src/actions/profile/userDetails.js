export const NAME = 'PROFILE';

export const USER_DETAILS = `${NAME}/USER_DETAILS`;
export const USER_DETAILS_SUCCESS = `${NAME}/USER_DETAILS_SUCCESS`;
export const USER_DETAILS_FAIL = `${NAME}/USER_DETAILS_FAIL`;
export const RESET_USER_DETAILS = `${NAME}/RESET_USER_DETAILS`;

export const getUserDetails = store => store[NAME].userDetails;

export const userDetails = data => ({
    type: USER_DETAILS,
    data,
});

export const userDetailsSuccess = data => ({
    type: USER_DETAILS_SUCCESS,
    data,
});

export const userDetailsFail = error => ({
    type: USER_DETAILS_FAIL,
    error,
});

export const resetUserDetails = () => ({
    type: RESET_USER_DETAILS,
});
