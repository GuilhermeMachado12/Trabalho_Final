import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { TextInput, Button, Card, Text, ActivityIndicator } from "react-native-paper";
import { db } from "../../firebaseConfig";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function ValorHora({ navigation }) {  
  const [valorHora, setValorHora] = useState("");
  const [loading, setLoading] = useState(false);

  const carregarValor = async () => {
    try {
      setLoading(true);
      const docRef = doc(db, "ValorHora", "valorHora");
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const valor = docSnap.data().valor;
        setValorHora(valor.toString().replace(".", ","));
      } else {
        console.log("Nenhum valor cadastrado ainda.");
      }
    } catch (error) {
      console.error("Erro ao buscar valor da hora:", error);
      Alert.alert("Erro", "Não foi possível carregar o valor atual.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarValor();
  }, []);

  const salvarValor = async () => {
    if (!valorHora.trim()) {
      Alert.alert("Atenção", "Informe um valor para a hora.");
      return;
    }

    const valorConvertido = parseFloat(valorHora.replace(",", "."));
    if (isNaN(valorConvertido) || valorConvertido <= 0) {
      Alert.alert("Erro", "Digite um valor numérico válido maior que zero.");
      return;
    }

    try {
      setLoading(true);
      await setDoc(doc(db, "ValorHora", "valorHora"), {
        valor: valorConvertido,
        atualizadoEm: new Date(),
      });

      Alert.alert("Sucesso 🎉", "Valor da hora atualizado com sucesso!", [
        {
          text: "OK",
          onPress: () => {
            navigation.navigate("Home");
          },
        },
      ]);

    } catch (error) {
      console.error("Erro ao salvar valor:", error);
      Alert.alert("Erro", "Não foi possível salvar o valor da hora.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title
          title="Valor por Hora"
          subtitle="Valor do Estacionamento"
        />
        <Card.Content>
          <TextInput
            label="Valor da hora (R$)"
            value={valorHora}
            onChangeText={setValorHora}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
          />

          {loading ? (
            <ActivityIndicator animating={true} size="large" style={{ marginVertical: 10 }} />
          ) : (
            <Button mode="contained" onPress={salvarValor} style={styles.button}>
              Salvar
            </Button>
          )}

          {valorHora ? (
            <Text style={styles.textInfo}>
              Valor atual: R$ {parseFloat(valorHora.replace(",", "."))
                .toFixed(2)
                .replace(".", ",")}
            </Text>
          ) : null}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAEAEA",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    borderRadius: 12,
    elevation: 3,
    paddingVertical: 10,
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginTop: 10,
  },
  textInfo: {
    marginTop: 12,
    textAlign: "center",
    fontSize: 16,
    color: "#333",
  },
});