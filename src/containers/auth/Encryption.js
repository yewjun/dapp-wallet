import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import '../../../global';
import bip39 from 'react-native-bip39';
import {ScrollView} from 'react-native-gesture-handler';
// const Web3 = require('web3');
// const web3 = new Web3(new Web3.providers.HttpProvider(''));
const bitcoin = require('bitcoinjs-lib');
const HDKey = require('hdkey');
const {
  privateToPublic,
  publicToAddress,
  toChecksumAddress,
} = require('ethereumjs-util');
const TronWeb = require('tronweb');

export default class Encryption extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      mnemonic: '',
      seed: '',
      xPrivateKey: '',
      xPublicKey: '',
      privateKey: '',
      publicKey: '',
      address: '',
      segwit: '',

      legacyPrivateKey: '',
      segwitPrivateKey: '',
      bech32PrivateKey: '',
      ethPrivateKey: '',
      trxPrivateKey: '',

      legacyPublicKey: '',
      segwitPublicKey: '',
      bech32PublicKey: '',
      ethPublicKey: '',
      trxPublicKey: '',

      legacyAddress: '',
      segwitAddress: '',
      bech32Address: '',
      ethAddress: '',
      trxAddress: '',

      legacyPath: '',
      segwitPath: '',
      bech32Path: '',
      ethPath: '',
      trxPath: '',
    };
  }

  generateMnemonic = async () => {
    try {
      return await bip39.generateMnemonic();
    } catch (e) {
      return false;
    }
  };

  getPrivateKey = () => {
    let seed = bip39.mnemonicToSeedHex(this.state.mnemonic);
    this.setState({seed});
  };

  generateMnemonicButtonOnPressed = () => {
    this.generateMnemonic().then((mnemonic) => {
      this.setState({mnemonic});
    });
  };

  // deriveAddress = () => {
  //     var seed = this.state.seed;
  //     var hdkey = HDKey.fromMasterSeed(Buffer.from(seed, 'hex'))
  //     this.setState({
  //         xPrivateKey: hdkey.privateExtendedKey,
  //         xPublicKey: hdkey.publicExtendedKey,
  //     })
  // }

  // deriveChildKey = () => {
  //     var seed = this.state.seed;
  //     var hdkey = HDKey.fromMasterSeed(Buffer.from(seed, 'hex'))
  //     var legacyChildKey = hdkey.derive(`m/44'/0'/0'/0/0'`);
  //     var segwitChildKey = hdkey.derive(`m/84'/0'/0'/0/0'`);
  //     var bech32ChildKey = hdkey.derive(`m/49'/0'/0'/0/0'`);

  //     let legacyPrivateKey = bitcoin.ECPair.fromPrivateKey(legacyChildKey.privateKey).toWIF()
  //     let segwitPrivateKey = bitcoin.ECPair.fromPrivateKey(segwitChildKey.privateKey).toWIF()
  //     let bech32PrivateKey = bitcoin.ECPair.fromPrivateKey(bech32ChildKey.privateKey).toWIF()
  //     console.log("legacyPrivateKey: ", legacyPrivateKey)
  //     console.log("segwitPrivateKey: ", segwitPrivateKey)
  //     console.log("bech32PrivateKey: ", bech32PrivateKey)

  //     let legacyPublicKey = legacyChildKey.publicKey.toString('hex');
  //     let segwitPublicKey = segwitChildKey.publicKey.toString('hex');
  //     let bech32PublicKey = bech32ChildKey.publicKey.toString('hex');
  //     console.log("legacyPublicKey: ", legacyPublicKey)
  //     console.log("segwitPublicKey: ", segwitPublicKey)
  //     console.log("bech32PublicKey: ", bech32PublicKey)

  //     let legacyAddress = bitcoin.payments.p2pkh({pubkey: legacyChildKey.publicKey}).address;
  //     let segwitAddress = bitcoin.payments.p2wpkh({pubkey: segwitChildKey.publicKey}).address;
  //     let bech32Address = bitcoin.payments.p2sh({redeem: bitcoin.payments.p2wpkh({pubkey: bech32ChildKey.publicKey})}).address;
  //     console.log("legacyAddress: ", legacyAddress)
  //     console.log("segwitAddress: ", segwitAddress)
  //     console.log("bech32Address: ", bech32Address)
  // }

  generate() {
    this.generateMnemonic().then((mnemonic) => {
      this.setState({mnemonic}, () => {
        let seed = bip39.mnemonicToSeedHex(this.state.mnemonic);
        this.setState({seed}, () => {
          console.log(this.state.mnemonic, this.state.seed);
          var seed = this.state.seed;
          var hdkey = HDKey.fromMasterSeed(Buffer.from(seed, 'hex'));

          // Bitcoin derivation path
          var legacyChildKey = hdkey.derive(`m/44'/0'/0'/0/0'`);
          var segwitChildKey = hdkey.derive(`m/84'/0'/0'/0/0'`);
          var bech32ChildKey = hdkey.derive(`m/49'/0'/0'/0/0'`);

          // Ethereum derivation path
          var ethChildKey = hdkey.derive(`m/44'/60'/0'/0/0`);

          // Tron derivation path
          var trxChildKey = hdkey.derive(`m/44'/195'/0'/0/0`);

          this.setState({
            legacyPath: `m/44'/0'/0'/0/0'`,
            segwitPath: `m/84'/0'/0'/0/0'`,
            bech32Path: `m/49'/0'/0'/0/0'`,
            ethPath: `m/44'/60'/0'/0/0`,
            trxPath: `m/44'/195'/0'/0/0`,
          });

          let legacyPrivateKey = bitcoin.ECPair.fromPrivateKey(
            legacyChildKey.privateKey,
          ).toWIF();
          let segwitPrivateKey = bitcoin.ECPair.fromPrivateKey(
            segwitChildKey.privateKey,
          ).toWIF();
          let bech32PrivateKey = bitcoin.ECPair.fromPrivateKey(
            bech32ChildKey.privateKey,
          ).toWIF();

          let legacyPublicKey = legacyChildKey.publicKey.toString('hex');
          let segwitPublicKey = segwitChildKey.publicKey.toString('hex');
          let bech32PublicKey = bech32ChildKey.publicKey.toString('hex');

          let legacyAddress = bitcoin.payments.p2pkh({
            pubkey: legacyChildKey.publicKey,
          }).address;
          let segwitAddress = bitcoin.payments.p2wpkh({
            pubkey: segwitChildKey.publicKey,
          }).address;
          let bech32Address = bitcoin.payments.p2sh({
            redeem: bitcoin.payments.p2wpkh({pubkey: bech32ChildKey.publicKey}),
          }).address;

          // Generate Ethereum Private, Public Key and Address
          var xkey = HDKey.fromExtendedKey(ethChildKey.privateExtendedKey);
          var ethPrivateKey = '0x' + xkey.privateKey.toString('hex');
          var ethPublicKey = '0x' + xkey.publicKey.toString('hex');
          var pubKey = privateToPublic(xkey.privateKey);
          var nonChecksumAddr = publicToAddress(pubKey).toString('hex');
          var ethAddress = toChecksumAddress('0x' + nonChecksumAddr);

          // Generate Tron Address
          var xkey = HDKey.fromExtendedKey(trxChildKey.privateExtendedKey);
          const HttpProvider = TronWeb.providers.HttpProvider;
          const fullNode = new HttpProvider('https://api.trongrid.io');
          const solidityNode = new HttpProvider('https://api.trongrid.io');
          const eventServer = new HttpProvider('https://api.trongrid.io');
          const privateKey = xkey.privateKey.toString('hex');
          const tronWeb = new TronWeb(
            fullNode,
            solidityNode,
            eventServer,
            privateKey,
          );
          var trxPrivateKey = xkey.privateKey.toString('hex');
          var trxPublicKey = xkey.publicKey.toString('hex');
          var trxAddress = tronWeb.defaultAddress.base58;

          this.setState({
            legacyPrivateKey,
            segwitPrivateKey,
            bech32PrivateKey,
            ethPrivateKey,
            trxPrivateKey,

            legacyPublicKey,
            segwitPublicKey,
            bech32PublicKey,
            ethPublicKey,
            trxPublicKey,

            legacyAddress,
            segwitAddress,
            bech32Address,
            ethAddress,
            trxAddress,
          });
        });
      });
    });
  }

  render() {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => this.generate()}>
            <Text style={styles.buttonText}>Generate</Text>
          </TouchableOpacity>
          {this.state.mnemonic.length > 0 && (
            <>
              <Text style={styles.title}>Mnemonic</Text>
              <Text style={styles.label}>{this.state.mnemonic}</Text>
            </>
          )}
          {this.state.seed.length > 0 && (
            <>
              <Text style={styles.title}>Seed</Text>
              <Text style={styles.label}>{this.state.seed}</Text>
            </>
          )}

          {this.state.bech32Address.length > 0 && (
            <>
              <Text style={styles.title}>Legacy</Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: 'black',
                  padding: 8,
                  marginTop: 8,
                }}>
                <Text style={styles.subtitle}>Path</Text>
                <Text style={styles.label}>{this.state.legacyPath}</Text>
                <Text style={styles.subtitle}>Private Key</Text>
                <Text style={styles.label}>{this.state.legacyPrivateKey}</Text>
                <Text style={styles.subtitle}>Public Key</Text>
                <Text style={styles.label}>{this.state.legacyPublicKey}</Text>
                <Text style={styles.subtitle}>Address</Text>
                <Text style={styles.label}>{this.state.legacyAddress}</Text>
              </View>

              <Text style={styles.title}>Segwit</Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: 'black',
                  padding: 8,
                  marginTop: 8,
                }}>
                <Text style={styles.subtitle}>Path</Text>
                <Text style={styles.label}>{this.state.segwitPath}</Text>
                <Text style={styles.subtitle}>Private Key</Text>
                <Text style={styles.label}>{this.state.segwitPrivateKey}</Text>
                <Text style={styles.subtitle}>Public Key</Text>
                <Text style={styles.label}>{this.state.segwitPublicKey}</Text>
                <Text style={styles.subtitle}>Address</Text>
                <Text style={styles.label}>{this.state.segwitAddress}</Text>
              </View>

              <Text style={styles.title}>Bech32</Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: 'black',
                  padding: 8,
                  marginTop: 8,
                }}>
                <Text style={styles.subtitle}>Path</Text>
                <Text style={styles.label}>{this.state.bech32Path}</Text>
                <Text style={styles.subtitle}>Private Key</Text>
                <Text style={styles.label}>{this.state.bech32PrivateKey}</Text>
                <Text style={styles.subtitle}>Public Key</Text>
                <Text style={styles.label}>{this.state.bech32PublicKey}</Text>
                <Text style={styles.subtitle}>Address</Text>
                <Text style={styles.label}>{this.state.bech32Address}</Text>
              </View>

              <Text style={styles.title}>Ethereum</Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: 'black',
                  padding: 8,
                  marginTop: 8,
                }}>
                <Text style={styles.subtitle}>Path</Text>
                <Text style={styles.label}>{this.state.ethPath}</Text>
                <Text style={styles.subtitle}>Private Key</Text>
                <Text style={styles.label}>{this.state.ethPrivateKey}</Text>
                <Text style={styles.subtitle}>Public Key</Text>
                <Text style={styles.label}>{this.state.ethPublicKey}</Text>
                <Text style={styles.subtitle}>Address</Text>
                <Text style={styles.label}>{this.state.ethAddress}</Text>
              </View>

              <Text style={styles.title}>Tron</Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: 'black',
                  padding: 8,
                  marginTop: 8,
                }}>
                <Text style={styles.subtitle}>Path</Text>
                <Text style={styles.label}>{this.state.trxPath}</Text>
                <Text style={styles.subtitle}>Private Key</Text>
                <Text style={styles.label}>{this.state.trxPrivateKey}</Text>
                <Text style={styles.subtitle}>Public Key</Text>
                <Text style={styles.label}>{this.state.trxPublicKey}</Text>
                <Text style={styles.subtitle}>Address</Text>
                <Text style={styles.label}>{this.state.trxAddress}</Text>
              </View>
            </>
          )}
        </ScrollView>

        {/* <Text style={styles.label}>{this.state.mnemonic}</Text>
                <TouchableOpacity
                    style={styles.button}
                    onPress={() => this.generateMnemonicButtonOnPressed()}>
                    <Text style={styles.buttonText}>Get Mnemonic</Text>
                </TouchableOpacity>
                <Text style={styles.label}>{this.state.mnemonic}</Text>

                <TouchableOpacity style={styles.button} onPress={() => this.getPrivateKey()}>
                    <Text style={styles.buttonText}>Get Seed</Text>
                </TouchableOpacity>
                <Text style={styles.label}>{this.state.seed}</Text> */}

        {/* <TouchableOpacity style={styles.button} onPress={() => this.deriveAddress()}>
                    <Text style={styles.buttonText}>Derive Address</Text>
                </TouchableOpacity>
                {this.state.xPrivateKey.length > 0 && 
                <Text style={styles.label}>xPrivate {this.state.xPrivateKey}</Text>
                }
                {this.state.xPublicKey.length > 0 && 
                    <Text style={styles.label}>xPublic {this.state.xPublicKey}</Text>
                } */}

        {/* <TouchableOpacity style={styles.button} onPress={() => this.deriveChildKey()}>
                    <Text style={styles.buttonText}>Derive Child Key</Text>
                </TouchableOpacity>
                {this.state.publicKey.length > 0 && 
                    <Text style={styles.label}>Public {this.state.publicKey}</Text>
                }
                {this.state.privateKey.length > 0 && 
                <Text style={styles.label}>Private {this.state.privateKey}</Text>
                }

                {this.state.address.length > 0 && 
                <Text style={styles.label}>Address {this.state.address}</Text>
                }

                {this.state.segwit.length > 0 && 
                <Text style={styles.label}>SegWit {this.state.segwit}</Text>
                } */}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 30,
  },
  button: {
    height: 45,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#fcba03',
    shadowColor: 'rgb(150, 150, 150)',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 1,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  label: {
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
  },
  subtitle: {
    fontWeight: 'bold',
    marginTop: 4,
  },
});
