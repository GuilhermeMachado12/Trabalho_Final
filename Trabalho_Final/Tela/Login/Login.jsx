import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  TextInput,
  Button,
  ActivityIndicator,
  useTheme,
  Card,
} from "react-native-paper";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebaseConfig";

export default function Login({ navigation }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const theme = useTheme();

  const handleLogin = async () => {
    if (!email || !senha) {
      Alert.alert("Campos obrigatórios", "Preencha e-mail e senha.");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, senha);
      const user = userCredential.user;

      if (!user.emailVerified) {
        Alert.alert(
          "Verificação pendente",
          "Por favor, verifique seu e-mail antes de continuar."
        );
        return;
      }

      Alert.alert("Sucesso", "Login realizado com sucesso!");
      navigation.replace("Home");
    } catch (error) {
      console.error("Erro no login:", error.message);
      Alert.alert("Erro", "E-mail ou senha inválidos.");
    } finally {
      setLoading(false);
    }
  };

  const resetarSenha = async () => {
    if (!email) {
      Alert.alert("Atenção", "Informe seu e-mail para redefinir a senha.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert("E-mail enviado", "Verifique seu e-mail para redefinir a senha.");
    } catch (error) {
      console.error("Erro ao enviar e-mail de redefinição:", error.message);
      Alert.alert("Erro", "Não foi possível enviar o e-mail. Tente novamente.");
    }
  };

  const irParaCadastro = () => {
    navigation.navigate("CadastroCliente");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Card style={styles.card}>
        <Card.Title
          title="Estacionamento App"
          subtitle="Login de Usuário"
          titleStyle={styles.title}
          subtitleStyle={styles.subtitle}
        />
        <Card.Content>
          <TextInput
            label="E-mail"
            value={email ?? ""}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <TextInput
            label="Senha"
            value={senha ?? ""}
            onChangeText={setSenha}
            mode="outlined"
            secureTextEntry={true}
            style={styles.input}
          />

          {loading ? (
            <ActivityIndicator
              animating={true}
              color={theme.colors.primary}
              style={{ marginVertical: 12 }}
            />
          ) : (
            <>
              <Button
                mode="contained"
                onPress={handleLogin}
                style={styles.button}
              >
                Entrar
              </Button>

              <Button
                mode="outlined"
                onPress={resetarSenha}
                style={styles.button}
              >
                Esqueci minha senha
              </Button>

              <Button
                mode="text"
                onPress={irParaCadastro}
                style={styles.button}
              >
                Criar nova conta
              </Button>
            </>
          )}
        </Card.Content>
      </Card>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAEAEA",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    borderRadius: 12,
    paddingVertical: 10,
    elevation: 4,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  subtitle: {
    color: "#666",
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginVertical: 6,
  },
});
