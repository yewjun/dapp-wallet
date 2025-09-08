import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Animated,
    Easing,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faSyncAlt } from '@fortawesome/free-solid-svg-icons';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';
import { REFRESHING_COUNT_DOWN_TIMER } from '../../constants/Constants';

class WalletRefresh extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            timer: REFRESHING_COUNT_DOWN_TIMER,
            spinValue: new Animated.Value(0),
        }
    }

    componentDidMount(){
        this.startTimer();
    }

    startSpinning = () => {
        this.spinningCall = Animated.loop(
            Animated.timing(
                this.state.spinValue,
              {
                toValue: 1,
                duration: 3000,
                easing: Easing.linear, // Easing is an additional import from react-native
                useNativeDriver: true  // To make use of native driver for performance
              }
            )).start()
    }

    stopSpinning = () => {
        this.setState({spinValue: new Animated.Value(0)});
        this.state.spinValue.stopAnimation();
    }

    startTimer = () => {
        this.clockCall = setInterval(() => {
            this.decrementClock();
        }, 1000);
    }
    
    decrementClock = () => {  
        this.setState((prevstate) => ({ 
            timer: prevstate.timer-1 
        }), () => {
            if(this.state.timer === 0) {
                this.onRefresh();
            }
        })
    };

    onRefresh(){
        // this.startSpinning();
        // clearInterval(this.clockCall);
        if(this.props.onRefresh) this.props.onRefresh();
        // this.setState({refreshing: true, timer: REFRESHING_COUNT_DOWN_TIMER}, () => {
        //     setTimeout(() => {
        //      this.stopSpinning();
        //      this.startTimer();
        //         this.setState({refreshing: false})
        //     }, 5000)
        // })
    }
    
    componentDidUpdate(prevProps){
        if(prevProps !== this.props){
            // console.log("Refreshing: ", this.props.refreshing);
            if(!prevProps.refreshing && this.props.refreshing) this.stopCountDown();
            else if(prevProps.refreshing && !this.props.refreshing) this.startCountDown();
        }   
    }

    startCountDown(){
        this.setState({timer: REFRESHING_COUNT_DOWN_TIMER}, () => {
            this.startTimer();
        })
        this.stopSpinning();
    }

    stopCountDown(){
        clearInterval(this.clockCall);
        this.startSpinning();
    }

    componentWillUnmount() {
        this.stopCountDown();
    }

    onRefreshPress = () => {
        this.onRefresh();
    }

    render(){
        const { refreshing } = this.props;
        // let refreshing = this.props.refreshing;
        let disabled = refreshing;
        return (
            <View style={{flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center'}}>
                {(this.state.timer <= 10 && this.state.timer > 0) &&
                <Text style={{fontSize: Styles.fs14, marginRight: Styles.w4, color: Colors.primaryDark}}>{this.state.timer}</Text>
                }
                <TouchableOpacity 
                    onPress={this.onRefreshPress}
                    disabled={disabled}
                    style={{flexDirection: 'row', alignItems: 'center', paddingVertical: Styles.w6}}>
                    <Text style={{fontSize: Styles.fs14, marginRight: Styles.w4, color: Colors.primaryDark}}>{refreshing?"Refreshing...":"Refresh"}</Text>
                    <Animated.View style={{transform:[{rotate: this.state.spinValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '360deg']
                        })}]}}>
                        <FontAwesomeIcon icon={faSyncAlt} color={Colors.primaryDark} size={Styles.w14}/>
                    </Animated.View>
                </TouchableOpacity>
            </View>
        )
    }
}

export default WalletRefresh;