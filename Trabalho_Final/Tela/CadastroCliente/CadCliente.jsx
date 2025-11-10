import React, { useState } from "react";
import {
  View,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { TextInput, Button, Card, Title, ActivityIndicator } from "react-native-paper";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig"; 

export default function CadCliente({ navigation }) {
  const [form, setForm] = useState({ nome: "", email: "", senha: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const criarUsuario = async () => {
    const { nome, email, senha } = form;

    if (!nome.trim() || !email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Por favor, preencha todos os campos.");
      return;
    }

    try {
      setLoading(true);

      const credencial = await createUserWithEmailAndPassword(auth, email, senha);
      const usuario = credencial.user;

      await sendEmailVerification(usuario);

      await setDoc(doc(db, "usuarios", usuario.uid), {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        dataCadastro: serverTimestamp(),
        verificado: false,
      });

      Alert.alert(
        "Sucesso 🎉",
        "Usuário criado com sucesso! Verifique seu e-mail antes de fazer login."
      );

      navigation.navigate("Login");
    } catch (error) {
      console.error("Erro ao criar usuário:", error);

      let mensagem = "Erro ao criar usuário. Tente novamente.";

      if (error.code) {
        switch (error.code) {
          case "auth/email-already-in-use":
            mensagem = "Este e-mail já está em uso.";
            break;
          case "auth/invalid-email":
            mensagem = "E-mail inválido.";
            break;
          case "auth/weak-password":
            mensagem = "A senha deve ter pelo menos 6 caracteres.";
            break;
          case "auth/network-request-failed":
            mensagem = "Falha de conexão. Verifique sua internet.";
            break;
          default:
            mensagem = `Erro inesperado: ${error.code}`;
            break;
        }
      }

      Alert.alert("Erro", mensagem);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Card style={styles.card}>
          <Title style={styles.titulo}>Cadastro de Usuário</Title>

          <TextInput
            label="Nome completo"
            value={form.nome}
            onChangeText={(valor) => handleChange("nome", valor)}
            style={styles.input}
            mode="outlined"
            left={<TextInput.Icon icon="account" />}
          />

          <TextInput
            label="E-mail"
            value={form.email}
            onChangeText={(valor) => handleChange("email", valor)}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            mode="outlined"
            left={<TextInput.Icon icon="email" />}
          />

          <TextInput
            label="Senha"
            value={form.senha}
            onChangeText={(valor) => handleChange("senha", valor)}
            secureTextEntry
            style={styles.input}
            mode="outlined"
            left={<TextInput.Icon icon="lock" />}
          />

          {loading ? (
            <ActivityIndicator animating size="large" style={styles.loading} />
          ) : (
            <Button mode="contained" onPress={criarUsuario} style={styles.botao}>
              Cadastrar
            </Button>
          )}

          <Button
            mode="text"
            onPress={() => navigation.navigate("Login")}
            style={styles.botaoLogin}
          >
            Já possui conta? Faça login
          </Button>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 20,
  },
  card: {
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#fff",
    elevation: 4,
  },
  titulo: {
    textAlign: "center",
    marginBottom: 16,
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  input: {
    marginBottom: 12,
  },
  botao: {
    marginTop: 10,
  },
  botaoLogin: {
    marginTop: 6,
    alignSelf: "center",
  },
  loading: {
    marginVertical: 12,
  },
});
