import Actions from '../../actions';

const getDefaultState = () => ({ data: null });

function seed(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.SET_SEED:
            return {
                data: action.data,
            };

        case Actions.RESET_SEED:
            return getDefaultState();

        default:
            return state;
    }
}

export default seed;