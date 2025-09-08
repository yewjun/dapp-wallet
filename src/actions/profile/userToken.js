export const NAME = 'PROFILE';

export const USER_TOKEN = `${NAME}/USER_TOKEN`;
export const RESET_USER_TOKEN = `${NAME}/RESET_USER_TOKEN`;

export const getUserToken = store => store[NAME].userToken;

export const userToken = data => ({
    type: USER_TOKEN,
    data,
});
export const resetUserToken = () => ({
    type: RESET_USER_TOKEN,
});