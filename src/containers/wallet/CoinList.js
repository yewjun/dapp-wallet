import React from 'react';
import { 
    View, 
    Text, 
    FlatList,
    ActivityIndicator,
 } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const DUMMY_LIST = [
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
    "Hello World",
];

class CoinList extends React.Component {
    constructor(props) {
        super(props);
        this.state={
            data: [],

            isRefreshing: false,
            isLoading: false,
        }
    }

    componentDidMount(){
        this.setState({isRefreshing: true}, () => {
            setTimeout(
                () => {
                    this.setState({isRefreshing: false,
                    data: DUMMY_LIST});
                }, 
                2000);
        })
    }

    _renderItem = ({item, index}) => {
        return (
            <View style={{borderWidth: 1, borderColor: 'black', borderRadius: 4,
                height: 48, justifyContent: 'center', alignItems: 'center', 
                marginVertical: 8}}>

                <Text>{`${index+1}) ${item}`}</Text>
            </View>
        )
    }

    refreshData = () => {
        this.setState({isRefreshing: true}, () => {
            setTimeout(() => {
                this.setState({
                    isRefreshing: false,
                    data: DUMMY_LIST,
                })
            }, 1000);
        })
    }

    handleLoadMore = () => {
        this.setState({isLoading: true}, () => {
            setTimeout(() => {
                this.setState({
                    isLoading: false,
                    data: this.state.data.concat(DUMMY_LIST),
                })
            }, 1000);
        })
    }

    _renderFooter = () => {
        return (
            this.state.isLoading?
            <View style={{alignItems: 'center'}}>
                <ActivityIndicator size='large' color='red'/>
            </View>
            :
            null
        )
    }

    render() {
        return (
            <SafeAreaView style={{justifyContent: 'center', flex: 1, padding: 20}}>
                <FlatList
                    data={this.state.data}
                    renderItem={this._renderItem}
                    keyExtractor={(item, index) => index.toString()}
                    onRefresh={this.refreshData}
                    refreshing={this.state.isRefreshing}
                    onEndReached={this.handleLoadMore}
                    ListFooterComponent={this._renderFooter}
                />
            </SafeAreaView>
        )
    }
}

export default CoinList;