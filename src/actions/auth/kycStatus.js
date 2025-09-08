export const NAME = 'AUTH';

export const KYC_STATUS = `${NAME}/KYC_STATUS`;
export const KYC_STATUS_SUCCESS = `${NAME}/KYC_STATUS_SUCCESS`;
export const KYC_STATUS_FAIL = `${NAME}/KYC_STATUS_FAIL`;
export const RESET_KYC_STATUS = `${NAME}/RESET_KYC_STATUS`;

export const getKycStatus = store => store[NAME].kycStatus;

export const kycStatus = data => ({
    type: KYC_STATUS,
    data,
});

export const kycStatusSuccess = data => ({
    type: KYC_STATUS_SUCCESS,
    data,
});

export const kycStatusFail = error => ({
    type: KYC_STATUS_FAIL,
    error,
});

export const resetKycStatus = () => ({
    type: RESET_KYC_STATUS,
});
