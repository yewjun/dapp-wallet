export const NAME = 'WALLET';

export const PIN_TYPE = `${NAME}/PIN_TYPE`;
export const RESET_PIN_TYPE = `${NAME}/RESET_PIN_TYPE`;

export const getPinType = store => store[NAME].pinType;

export const pinType = data => ({
    type: PIN_TYPE,
    data,
});
export const resetPinType = () => ({
    type: RESET_PIN_TYPE,
});