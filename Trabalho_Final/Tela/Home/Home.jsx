import { StyleSheet,View, Button } from 'react-native';
export default function Home({ navigation }) {

    const Entrada = () => {
        navigation.navigate('Entrada');
    }

    const Saida = () => {
        navigation.navigate('Saida');
    }

    const valorHora = () => {
        navigation.navigate('ValorHora');
    }

    const Totalizacao = () => {
        navigation.navigate('Totalizacao');
    }

    return (
        <View style={styles.container}>

            <View style={{ marginBottom: 10, borderWidth: 1, padding: 8, borderRadius: 5 }}>
                <Button title='Entrada' onPress={Entrada}>CadEntrada</Button>
            </View>
            <View style={{ marginBottom: 10, borderWidth: 1, padding: 8, borderRadius: 5 }}>
                <Button title='Valor da hora' onPress={valorHora}>Valor da hora</Button>
            </View>
            <View style={{ marginBottom: 10, borderWidth: 1, padding: 8, borderRadius: 5 }}>
                <Button title='Saida' onPress={Saida}>Saida</Button>
            </View>
            <View style={{ marginBottom: 10, borderWidth: 1, padding: 8, borderRadius: 5 }}>
                <Button title='Totalizacao' onPress={Totalizacao}>Totalizacao</Button>
            </View>
        </View>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    }
});