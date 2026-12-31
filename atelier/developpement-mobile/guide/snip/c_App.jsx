import { Button, Text, View } from 'react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './c_store';

function CompteurScreen() {
  const compteur = useSelector((state) => state.compteur);   // lire
  const dispatch = useDispatch();                            // demander un changement

  return (
    <View>
      <Text>Valeur : {compteur}</Text>
      <Button title="+1" onPress={() => dispatch({ type: 'INCREMENT' })} />
      <Button title="-1" onPress={() => dispatch({ type: 'DECREMENT' })} />
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <CompteurScreen />
    </Provider>
  );
}
