import axios from 'axios';

export const configureInterceptor = () => { };

export const getHeader = () => {
  return {
    'Content-Type': 'application/json',
    // 'Accept': '*/*',
    'Accept': 'application/json',
  };
};

export const getFullUrl = endpoint => {
  return 'https://staging.boct.io/' + endpoint;
  // return 'http://159.65.14.138/' + endpoint;
  // return 'http://127.0.0.1:8000/' + endpoint;
  // return 'http://10.0.2.2:8000/' + endpoint;
};

export const fetchApi = (method, endpoint, params, headers) =>
  axios({
    method,
    headers: headers || getHeader(),
    url: getFullUrl(endpoint),
    data: params,
  })
    .then(response => ({ response }))
    .catch(error => ({ error }));

export const fetchBinanceApi = (method, endpoint, params, headers) =>
  axios({
    method,
    headers: headers || getHeader(),
    url: `https://api.binance.com/${endpoint}`,
    data: params,
  })
    .then(response => ({ response }))
    .catch(error => ({ error }));