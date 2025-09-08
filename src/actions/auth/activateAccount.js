export const NAME = 'AUTH';

export const ACTIVATE_ACCOUNT = `${NAME}/ACTIVATE_ACCOUNT`;
export const ACTIVATE_ACCOUNT_SUCCESS = `${NAME}/ACTIVATE_ACCOUNT_SUCCESS`;
export const ACTIVATE_ACCOUNT_FAIL = `${NAME}/ACTIVATE_ACCOUNT_FAIL`;
export const RESET_ACTIVATE_ACCOUNT = `${NAME}/RESET_ACTIVATE_ACCOUNT`;

export const getActivateAccount = store => store[NAME].activateAccount;

export const activateAccount = data => ({
    type: ACTIVATE_ACCOUNT,
    data,
});

export const activateAccountSuccess = data => ({
    type: ACTIVATE_ACCOUNT_SUCCESS,
    data,
});

export const activateAccountFail = error => ({
    type: ACTIVATE_ACCOUNT_FAIL,
    error,
});

export const resetActivateAccount = () => ({
    type: RESET_ACTIVATE_ACCOUNT,
});
