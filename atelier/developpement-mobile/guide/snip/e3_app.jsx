import { Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './e3_store';
import ListeScreen from './e3_liste';
import FicheScreen from './e3_fiche';

const Stack = createStackNavigator();

function LoginScreen() {
  const dispatch = useDispatch();
  return <Button title="Entrer" onPress={() => dispatch({ type: 'LOGIN' })} />;
}

function Racine() {
  const logged = useSelector((state) => state.logged);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {logged ? (
        <>
          <Stack.Screen name="Liste" component={ListeScreen} />
          <Stack.Screen name="Fiche" component={FicheScreen} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Racine />
      </NavigationContainer>
    </Provider>
  );
}
