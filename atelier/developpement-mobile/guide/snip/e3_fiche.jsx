import { Button, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function FicheScreen() {
  const etudiant = useSelector((state) => state.etudiant);
  const dispatch = useDispatch();
  if (!etudiant) return null;
  return (
    <View>
      <Text>{etudiant.nom} : {etudiant.moyenne} / 20</Text>
      <Button title="Se déconnecter" onPress={() => dispatch({ type: 'LOGOUT' })} />
    </View>
  );
}
