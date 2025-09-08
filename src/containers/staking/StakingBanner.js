import React from 'react';
import { SliderBox } from 'react-native-image-slider-box';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const BANNER = [
    require('../../assets/staking/komodo.png'),
    require('../../assets/staking/algorand.png'),          // Local image
]

const StakingBanner = () => {
    return (
        <SliderBox
            images={BANNER}
            onCurrentImagePressed={index => console.warn(`image ${index} pressed`)}
            autoplay={true}
            resizeMode={'contain'}
            ImageComponentStyle={{ borderRadius: 8, width: '94%', marginVertical: Styles.w8 }}
            circleLoop />
    );
}

export default StakingBanner;