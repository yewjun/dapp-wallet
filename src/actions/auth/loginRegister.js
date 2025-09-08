export const NAME = 'AUTH';

export const LOGIN_REGISTER = `${NAME}/LOGIN_REGISTER`;
export const LOGIN_REGISTER_SUCCESS = `${NAME}/LOGIN_REGISTER_SUCCESS`;
export const LOGIN_REGISTER_FAIL = `${NAME}/LOGIN_REGISTER_FAIL`;
export const RESET_LOGIN_REGISTER = `${NAME}/RESET_LOGIN_REGISTER`;

export const getLoginRegister = store => store[NAME].loginRegister;

export const loginRegister = data => ({
    type: LOGIN_REGISTER,
    data,
});

export const loginRegisterSuccess = data => ({
    type: LOGIN_REGISTER_SUCCESS,
    data,
});

export const loginRegisterFail = error => ({
    type: LOGIN_REGISTER_FAIL,
    error,
});

export const resetLoginRegister = () => ({
    type: RESET_LOGIN_REGISTER,
});
