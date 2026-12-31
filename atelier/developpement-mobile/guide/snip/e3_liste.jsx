import { useEffect, useState } from 'react';
import { FlatList, Text, TouchableOpacity } from 'react-native';
import { useDispatch } from 'react-redux';

export default function ListeScreen({ navigation }) {
  const [etudiants, setEtudiants] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    fetch('https://api.example.com/etudiants')
      .then((res) => res.json())
      .then((data) => setEtudiants(data));
  }, []);

  const ouvrir = (etudiant) => {
    dispatch({ type: 'SET_ETUDIANT', payload: etudiant });
    navigation.navigate('Fiche');
  };

  return (
    <FlatList
      data={etudiants}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => ouvrir(item)}>
          <Text>{item.nom}</Text>
        </TouchableOpacity>
      )}
    />
  );
}
