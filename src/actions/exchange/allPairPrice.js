export const NAME = 'EXCHANGE';

export const ALL_PAIR_PRICE = `${NAME}/ALL_PAIR_PRICE`;
export const ALL_PAIR_PRICE_SUCCESS = `${NAME}/ALL_PAIR_PRICE_SUCCESS`;
export const ALL_PAIR_PRICE_FAIL = `${NAME}/ALL_PAIR_PRICE_FAIL`;
export const RESET_ALL_PAIR_PRICE = `${NAME}/RESET_ALL_PAIR_PRICE`;

export const getAllPairPrice = store => store[NAME].allPairPrice;

export const allPairPrice = data => ({
    type: ALL_PAIR_PRICE,
    data,
});

export const allPairPriceSuccess = data => ({
    type: ALL_PAIR_PRICE_SUCCESS,
    data,
});

export const allPairPriceFail = error => ({
    type: ALL_PAIR_PRICE_FAIL,
    error,
});

export const resetAllPairPrice = () => ({
    type: RESET_ALL_PAIR_PRICE,
});
