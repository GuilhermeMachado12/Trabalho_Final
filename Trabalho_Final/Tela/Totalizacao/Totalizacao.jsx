import React, { useEffect, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Card, Text, Button, Divider } from "react-native-paper";
import { db } from "../../firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

export default function Totalizacao() {
  const [quantidade, setQuantidade] = useState(0);
  const [valorTotal, setValorTotal] = useState(0);
  const [dataAtual, setDataAtual] = useState("");

  useEffect(() => {
    const hoje = new Date();
    const dataFormatada = hoje.toLocaleDateString("pt-BR");
    setDataAtual(dataFormatada);
    carregarTotalizacao(dataFormatada);
  }, []);

  const carregarTotalizacao = async (data) => {
    try {
      const snapshot = await getDocs(collection(db, "Saidas"));
      let contador = 0;
      let soma = 0;

      snapshot.forEach((docSnap) => {
        const registro = docSnap.data();

        if (registro.dataSaida === data) {
          contador++;
          soma += Number(registro.valorCobrado) || 0;
        }
      });

      setQuantidade(contador);
      setValorTotal(soma);
    } catch (error) {
      console.error("Erro ao carregar totalização:", error);
      Alert.alert("Erro", "Não foi possível carregar os dados de totalização.");
    }
  };

  const atualizar = async () => {
    await carregarTotalizacao(dataAtual);
    Alert.alert("Atualizado", "Totalização atualizada com sucesso!");
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title
          title="📊 Totalização do Estacionamento"
          subtitle={`Data: ${dataAtual || "--/--/----"}`}
        />

        <Card.Content>
          <Divider style={styles.divisor} />

          <Text style={styles.label}>🚗 Total de veículos registrados:</Text>
          <Text style={styles.valor}>{String(quantidade)}</Text>

          <Text style={styles.label}>💰 Valor total arrecadado:</Text>
          <Text style={styles.valor}>
            R$ {valorTotal.toFixed(2).replace(".", ",")}
          </Text>

          <Button
            mode="contained"
            onPress={atualizar}
            style={styles.botao}
            icon="refresh"
          >
            Atualizar
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F4F4",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    borderRadius: 12,
    elevation: 4,
    paddingVertical: 10,
  },
  divisor: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    color: "#444",
    marginTop: 8,
  },
  valor: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 12,
  },
  botao: {
    marginTop: 20,
    paddingVertical: 5,
  },
});
