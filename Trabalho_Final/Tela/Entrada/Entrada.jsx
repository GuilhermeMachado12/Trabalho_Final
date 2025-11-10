import React, { useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { TextInput, Button, Card } from "react-native-paper";
import { db, Timestamp } from "../../firebaseConfig";
import { collection, addDoc } from "firebase/firestore";

export default function Entrada({ navigation }) {
  const [placa, setPlaca] = useState("");
  const [dataEntrada, setDataEntrada] = useState("");
  const [horaEntrada, setHoraEntrada] = useState("");

  const cadastrarEntrada = async () => {
    if (!placa || !dataEntrada || !horaEntrada) {
      Alert.alert("Erro", "Preencha todos os campos antes de salvar.");
      return;
    }

    try {
      const agora = new Date();
      const dataLocal = agora.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
      const horaLocal = agora.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      });

      await addDoc(collection(db, "Entradas"), {
        placa: placa.toUpperCase(),
        dataEntrada: dataLocal,
        horaEntrada: horaLocal,
        ativo: true,
      });

      Alert.alert("Sucesso", "Entrada cadastrada com sucesso!");
      setPlaca("");
      setDataEntrada("");
      setHoraEntrada("");

      if (navigation) navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível cadastrar a entrada.");
    }
  };

  const preencherAgora = () => {
    const agora = new Date();
    const dataLocal = agora.toLocaleDateString("pt-BR", {
      timeZone: "America/Sao_Paulo",
    });
    const horaLocal = agora.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });

    setDataEntrada(dataLocal);
    setHoraEntrada(horaLocal);
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="Registrar Entrada" subtitle="Estacionamento" />
        <Card.Content>
          <TextInput
            label="Placa do veículo"
            value={placa}
            onChangeText={setPlaca}
            mode="outlined"
            autoCapitalize="characters"
            style={styles.input}
          />

          <TextInput
            label="Data de entrada"
            value={dataEntrada}
            onChangeText={setDataEntrada}
            placeholder="DD/MM/AAAA"
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="Hora de entrada"
            value={horaEntrada}
            onChangeText={setHoraEntrada}
            placeholder="HH:MM"
            mode="outlined"
            style={styles.input}
          />

          <Button
            mode="outlined"
            onPress={preencherAgora}
            style={styles.buttonSecondary}
          >
            Usar data e hora atuais
          </Button>

          <Button
            mode="contained"
            onPress={cadastrarEntrada}
            style={styles.buttonPrimary}
          >
            Cadastrar Entrada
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
  input: {
    marginBottom: 12,
  },
  buttonPrimary: {
    marginTop: 10,
  },
  buttonSecondary: {
    marginTop: 5,
  },
});
