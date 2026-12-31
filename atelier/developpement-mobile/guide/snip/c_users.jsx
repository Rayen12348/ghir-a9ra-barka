import { useEffect, useState } from 'react';
import { FlatList, Text } from 'react-native';

export default function UsersScreen() {
  const [users, setUsers] = useState([]);            // 1. liste vide au départ

  useEffect(() => {
    fetch('https://api.example.com/users')           // 2. après le premier affichage
      .then((res) => res.json())
      .then((data) => setUsers(data));               // 3. l'état change : nouveau rendu
  }, []);                                            //    [] : une seule fois

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => <Text>{item.name}</Text>}
    />
  );
}
