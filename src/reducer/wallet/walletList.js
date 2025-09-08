import Actions from 'actions';

const getDefaultState = () => ({ data: null });

function walletList(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.WALLET_LIST:
            return {
                data: action.data.walletCoin,
            };
        case Actions.RESET_WALLET_LIST:
            return getDefaultState();
        default:
            return state;
    }
}

export default walletList;
