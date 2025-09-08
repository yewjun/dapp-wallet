import React from 'react';
import { SliderBox } from 'react-native-image-slider-box';
import Styles from '../../constants/Styles';

const BANNER = [require('../../assets/staking/komodo.png'),
require('../../assets/staking/algorand.png')]

const Slider = () => {
    return (
        <SliderBox
            images={BANNER}
            onCurrentImagePressed={index => console.warn(`image ${index} pressed`)}
            style={{width: Styles.p90, borderRadius: 8}}
            autoplay={true}
            circleLoop/>
    );
}

export default Slider;