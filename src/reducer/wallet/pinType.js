import Actions from 'actions';

const getDefaultState = () => ({ type: null });

function pinType(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.PIN_TYPE:
            return {
                type: action.data.type,
            };
        case Actions.RESET_PIN_TYPE:
            return getDefaultState();
        default:
            return state;
    }
}

export default pinType;
