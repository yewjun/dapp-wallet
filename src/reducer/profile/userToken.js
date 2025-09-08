import Actions from 'actions';

const getDefaultState = () => ({ data: null, date: null });

function userToken(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.USER_TOKEN:
            return {
                date: action.data.date,
                data: action.data.token,
            };
        case Actions.RESET_USER_TOKEN:
            return getDefaultState();
        default:
            return state;
    }
}

export default userToken;
