import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function allPairPrice(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.ALL_PAIR_PRICE:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.ALL_PAIR_PRICE_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.ALL_PAIR_PRICE_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_ALL_PAIR_PRICE:
            return getDefaultState();
        default:
            return state;
    }
}

export default allPairPrice;