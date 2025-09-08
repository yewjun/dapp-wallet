import { fetchApi, fetchBinanceApi } from './helper';

// https://www.binance.com/api/v1/ticker/allBookTickers
export const allPairPrice = () => {
    let allPairPrice = fetchBinanceApi('get', 'api/v1/ticker/allPrices');
    console.log("All Pair Price:", allPairPrice);
    return allPairPrice;
};

// /api/user/authentication
export const loginRegister = (body) => {
    let loginRegister = fetchApi('post', 'api/user/authentication', body);
    console.log("Login Register: ", loginRegister);
    return loginRegister;
}

// /api/user/activate
export const activateAccount = (body, header) => {
    let activateAccount = fetchApi('post', 'api/user/activate', body, header);
    console.log("Activate Account: ", activateAccount);
    return activateAccount;
}

// /api/user/password/reset
export const resetPassword = (body) => {
    let resetPassword = fetchApi('post', 'api/user/password/reset', body);
    console.log("password reset: ", resetPassword);
    return resetPassword;
}

// /api/user/logout
export const logout = (header) => {
    let logout = fetchApi('post', 'api/user/logout', null, header);
    console.log("Logout: ", logout);
    return logout;
}

// /api/kyc/status
export const kycStatus = (header) => {
    let kycStatus = fetchApi('get', 'api/kyc/status', null, header);
    console.log("kyc status: ", kycStatus);
    return kycStatus;
}

// /api/kyc/submit
export const kycSubmit = (body, header) => {
    let kycSubmit = fetchApi('post', 'api/kyc/submit', body, header);
    console.log("kyc submit: ", kycSubmit);
    return kycSubmit;
}

// /api/wallet/balance
export const walletBalance = (body, header) => {
    let walletBalance = fetchApi('get', 'api/wallet/balance', body, header);
    console.log("wallet balance: ", walletBalance);
    return walletBalance;
}

// /api/fiat
export const fiatCurrency = (params) => {
    let fiatCurrency = fetchApi('get', `api/fiat?${params}`);
    console.log("Fiat Currency: ", fiatCurrency);
    return fiatCurrency;
}

// /api/user/details
export const userDetails = (header) => {
    let userDetails = fetchApi('get', 'api/user/details', null, header);
    console.log("User details: ", userDetails);
    return userDetails;
}

// /api/wallet/fiat/deposit
export const fiatDeposit = (body, header) => {
    let fiatDeposit = fetchApi('post', 'api/wallet/fiat/deposit', body, header);
    console.log("Fiat Deposit: ", fiatDeposit);
    return fiatDeposit;
}

// /api/wallet/withdraw
export const fiatWithdraw = (body, header) => {
    let fiatWithdraw = fetchApi('post', 'api/wallet/withdraw', body, header);
    console.log("Fiat Withdraw: ", fiatWithdraw);
    return fiatWithdraw;
}