import { createStackNavigator } from "@react-navigation/stack";
import { NavigationContainer } from "@react-navigation/native";
import { Provider as PaperProvider } from "react-native-paper";

import Home from "./Tela/Home/Home";
import Login from "./Tela/Login/Login";
import CadastroCliente from "./Tela/CadastroCliente/CadCliente";
import ValorHora from "./Tela/ValorHora/ValorHora";
import Saida from "./Tela/Saida/Saida";
import Entrada from "./Tela/Entrada/Entrada"
import Totalizacao from "./Tela/Totalizacao/Totalizacao"

export default function App() {
  const Stack = createStackNavigator();
  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          <Stack.Screen name="Login" component={Login}/>
          <Stack.Screen name="Home" component={Home}/>
          <Stack.Screen name="ValorHora" component={ValorHora}/>
          <Stack.Screen name="Saida" component={Saida}/>
          <Stack.Screen name="CadastroCliente" component={CadastroCliente}/>
          <Stack.Screen name="Entrada" component={Entrada}/>
          <Stack.Screen name="Totalizacao" component={Totalizacao}/>
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>  
  );
}

