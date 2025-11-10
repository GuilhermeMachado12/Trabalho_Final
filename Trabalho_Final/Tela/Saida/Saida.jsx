import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { TextInput, Button, Card, Text, Menu, Divider } from "react-native-paper";
import { db } from "../../firebaseConfig";
import { collection,getDocs,doc,updateDoc,Timestamp,getDoc,addDoc,} from "firebase/firestore";

export default function Saida() {
  const [placas, setPlacas] = useState([]);
  const [placaSelecionada, setPlacaSelecionada] = useState("");
  const [horaSaida, setHoraSaida] = useState("");
  const [valorCobrar, setValorCobrar] = useState(null);
  const [menuVisivel, setMenuVisivel] = useState(false);

  useEffect(() => {
    carregarPlacas();
  }, []);

  const carregarPlacas = async () => {
    try {
      const snapshot = await getDocs(collection(db, "Entradas"));
      const lista = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .filter((e) => e.ativo === true);

      setPlacas(lista);
    } catch (error) {
      console.error("Erro ao carregar placas:", error);
      Alert.alert("Erro", "Falha ao carregar placas ativas.");
    }
  };

  const isValidBrDate = (s) => /^\d{2}\/\d{2}\/\d{4}$/.test(s);
  const isValidTime = (s) => {
    if (!/^\d{2}:\d{2}$/.test(s)) return false;
    const [hh, mm] = s.split(":").map(Number);
    return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
  };

  const parseBrDateTimeToDate = (dateBr, timeHm) => {
    if (!isValidBrDate(dateBr) || !isValidTime(timeHm)) return null;
    const [dia, mes, ano] = dateBr.split("/").map(Number);
    const [hora, min] = timeHm.split(":").map(Number);
    const utcMs = Date.UTC(ano, mes - 1, dia, hora + 3, min, 0, 0);
    return new Date(utcMs);
  };

  const calcularValor = async () => {
    if (!placaSelecionada || !horaSaida) {
      Alert.alert("Atenção", "Selecione a placa e informe o horário de saída.");
      return;
    }

    try {
      const valorConfig = await getDoc(doc(db, "ValorHora", "valorHora"));
      if (!valorConfig.exists()) {
        Alert.alert("Erro", "Nenhum valor de hora foi registrado.");
        return;
      }

      const valorHora = Number(valorConfig.data().valor);
      if (isNaN(valorHora) || valorHora <= 0) {
        Alert.alert("Erro", "O valor por hora registrado é inválido.");
        return;
      }

      const entrada = placas.find((p) => p.placa === placaSelecionada);
      if (!entrada) {
        Alert.alert("Erro", "Registro de entrada não encontrado.");
        return;
      }

      const horaEntradaUsar = entrada.horaEntrada || entrada.hora;
      const dataEntradaUsar = entrada.dataEntrada || entrada.data;

      if (!horaEntradaUsar || !dataEntradaUsar) {
        Alert.alert("Erro", "Data/hora de entrada não encontrada para esta placa.");
        return;
      }

      let entradaDate = null;
      if (entrada.criadoEm && typeof entrada.criadoEm.toDate === "function") {
        entradaDate = entrada.criadoEm.toDate();
      } else {
        entradaDate = parseBrDateTimeToDate(dataEntradaUsar, horaEntradaUsar);
      }

      if (!entradaDate) {
        Alert.alert("Erro", "Data/hora de entrada inválida. Verifique o registro.");
        return;
      }

      const saidaDate = parseBrDateTimeToDate(dataEntradaUsar, horaSaida);
      if (!saidaDate) {
        Alert.alert("Erro", "Hora de saída inválida. Use o formato HH:MM.");
        return;
      }

      if (saidaDate.getTime() < entradaDate.getTime()) {
        saidaDate.setTime(saidaDate.getTime() + 24 * 60 * 60 * 1000);
      }

      const diffMs = saidaDate - entradaDate;
      const diffHoras = diffMs / (1000 * 60 * 60);
      const totalHoras = Math.ceil(Math.max(1, diffHoras));
      const valorTotal = totalHoras * valorHora;

      await updateDoc(doc(db, "Entradas", entrada.id), {
        ativo: false,
      });

      const agora = new Date();
      const dataHoraLocal = new Date(
        agora.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })
      );
      const timestampLocal = Timestamp.fromDate(dataHoraLocal);

      await addDoc(collection(db, "Saidas"), {
        placa: placaSelecionada.toUpperCase(),
        dataEntrada: dataEntradaUsar,
        horaEntrada: horaEntradaUsar,
        dataSaida: new Date().toLocaleDateString("pt-BR", {
          timeZone: "America/Sao_Paulo",
        }),
        horaSaida: horaSaida.trim(),
        valorCobrado: valorTotal,
      });

      setValorCobrar(valorTotal.toFixed(2));
      Alert.alert(
        "Saída registrada",
        `💵 Valor a cobrar: R$ ${valorTotal.toFixed(2).replace(".", ",")}`
      );

      setHoraSaida("");
      setPlacaSelecionada("");
      carregarPlacas();
    } catch (error) {
      console.error("Erro ao calcular valor:", error);
      Alert.alert("Erro", "Falha ao calcular ou atualizar o valor da saída.");
    }
  };

  const preencherHoraAtual = () => {
    const agora = new Date();
    const hora = agora.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });
    setHoraSaida(hora);
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title
          title="🚗 Saída de Estacionamento"
          subtitle="Calcular valor a cobrar"
        />
        <Card.Content>
          <Menu
            visible={menuVisivel}
            onDismiss={() => setMenuVisivel(false)}
            anchor={
              <Button
                mode="outlined"
                onPress={() => setMenuVisivel(true)}
                style={styles.input}
              >
                {placaSelecionada
                  ? `Placa: ${placaSelecionada}`
                  : "Selecione a placa"}
              </Button>
            }
          >
            {placas.length > 0 ? (
              placas.map((item) => (
                <Menu.Item
                  key={item.id}
                  onPress={() => {
                    setPlacaSelecionada(item.placa);
                    setMenuVisivel(false);
                  }}
                  title={item.placa}
                />
              ))
            ) : (
              <Menu.Item title="Nenhum veículo ativo" disabled />
            )}
          </Menu>

          <TextInput
            label="Hora de saída"
            value={horaSaida}
            onChangeText={setHoraSaida}
            mode="outlined"
            placeholder="HH:MM"
            style={styles.input}
          />

          <Button
            mode="outlined"
            onPress={preencherHoraAtual}
            style={styles.buttonSecondary}
          >
            Usar hora atual
          </Button>

          <Button
            mode="contained"
            onPress={calcularValor}
            style={styles.buttonPrimary}
          >
            Registrar Saída
          </Button>

          {valorCobrar && (
            <View style={styles.resultadoContainer}>
              <Divider style={{ marginVertical: 10 }} />
              <Text style={styles.resultadoText}>
                💵 Valor a cobrar: R$ {valorCobrar.replace(".", ",")}
              </Text>
            </View>
          )}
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
  },
  input: {
    marginBottom: 10,
  },
  buttonPrimary: {
    marginTop: 10,
  },
  buttonSecondary: {
    marginTop: 5,
  },
  resultadoContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  resultadoText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2E7D32",
  },
});
