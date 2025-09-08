export const NAME = 'AUTH';

export const RESET_PASSWORD = `${NAME}/RESET_PASSWORD`;
export const RESET_PASSWORD_SUCCESS = `${NAME}/RESET_PASSWORD_SUCCESS`;
export const RESET_PASSWORD_FAIL = `${NAME}/RESET_PASSWORD_FAIL`;
export const RESET_RESET_PASSWORD = `${NAME}/RESET_RESET_PASSWORD`;

export const getResetPassword = store => store[NAME].resetPassword;

export const resetPassword = data => ({
    type: RESET_PASSWORD,
    data,
});

export const resetPasswordSuccess = data => ({
    type: RESET_PASSWORD_SUCCESS,
    data,
});

export const resetPasswordFail = error => ({
    type: RESET_PASSWORD_FAIL,
    error,
});

export const resetResetPassword = () => ({
    type: RESET_RESET_PASSWORD,
});
