import { createStore } from 'redux';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Text, View } from 'react-native';

const initialState = { panier: [] };

function panierReducer(state = initialState, action) {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, panier: [...state.panier, action.payload] };
    case 'REMOVE_ITEM':
      return { ...state, panier: state.panier.filter((p) => p.id !== action.payload) };
    case 'CLEAR':
      return { ...state, panier: [] };
    default:
      return state;
  }
}

export const store = createStore(panierReducer);

export function PanierScreen() {
  const panier = useSelector((state) => state.panier);
  const dispatch = useDispatch();
  const total = panier.reduce((somme, p) => somme + p.prix, 0);

  return (
    <View>
      {panier.map((p) => (
        <View key={p.id}>
          <Text>{p.nom} : {p.prix} DT</Text>
          <Button title={'Retirer ' + p.nom}
            onPress={() => dispatch({ type: 'REMOVE_ITEM', payload: p.id })} />
        </View>
      ))}
      <Text>Total : {total} DT</Text>
      <Button title="Vider" onPress={() => dispatch({ type: 'CLEAR' })} />
    </View>
  );
}
