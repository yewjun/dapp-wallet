import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function kycStatus(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.KYC_STATUS:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.KYC_STATUS_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.KYC_STATUS_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_KYC_STATUS:
            return getDefaultState();
        default:
            return state;
    }
}

export default kycStatus;