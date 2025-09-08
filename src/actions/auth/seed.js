export const NAME = 'AUTH';

export const SET_SEED = `${NAME}/SET_SEED`;
export const RESET_SEED = `${NAME}/RESET_SEED`;

export const getSeed = store => store[NAME].seed;

export const setSeed = data => ({
    type: SET_SEED,
    data,
});

export const resetSeed = () => ({
    type: RESET_SEED,
});
