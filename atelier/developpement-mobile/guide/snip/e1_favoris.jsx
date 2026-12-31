import { Button, Text, View } from 'react-native';
import { createStore } from 'redux';
import { Provider, useDispatch, useSelector } from 'react-redux';

const initialState = { favoris: [] };

function favorisReducer(state = ⟦initialState⟧, action) {
  switch (⟦action.type⟧) {
    case 'ADD_FAVORI':
      return { ⟦...state⟧, favoris: [⟦...state.favoris⟧, ⟦action.payload⟧] };
    case 'CLEAR_FAVORIS':
      return { ...state, favoris: ⟦[]⟧ };
    default:
      return ⟦state⟧;
  }
}

const store = createStore(⟦favorisReducer⟧);

function FavorisScreen() {
  const favoris = ⟦useSelector⟧((state) => state.favoris);
  const dispatch = ⟦useDispatch()⟧;
  return (
    <View>
      <Text>Favoris : {favoris.length}</Text>
      <Button
        title="Ajouter"
        onPress={() => dispatch({ type: 'ADD_FAVORI', payload: { id: '1', titre: 'Zadig' } })}
      />
      <Button title="Vider" onPress={() => dispatch({ type: 'CLEAR_FAVORIS' })} />
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <FavorisScreen />
    </Provider>
  );
}
