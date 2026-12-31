// Ready-made programs for the React Native sandbox. API: what fetch answers.
export const API = { 'https://jsonplaceholder.typicode.com/users': [{ id: 1, name: 'Leila Ben Ali', email: 'leila@exemple.tn' }, { id: 2, name: 'Salah Trabelsi', email: 'salah@exemple.tn' }, { id: 3, name: 'Ines Gharbi', email: 'ines@exemple.tn' }, { id: 4, name: 'Mounir Jaziri', email: 'mounir@exemple.tn' }] };
export const MODELS = [
  { id: 'compteur', nom: 'Un compteur', files: { 'App.jsx': `import React, { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function App() {
  const [compteur, setCompteur] = useState(0);

  return (
    <View style={styles.page}>
      <Text style={styles.nombre}>{compteur}</Text>
      <Button title="Ajouter" onPress={() => setCompteur(compteur + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 },
  nombre: { fontSize: 64, fontWeight: 'bold' },
});
` } },
  { id: 'liste', nom: 'Une liste filtrée', files: { 'App.jsx': `import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StyleSheet } from 'react-native';

const COURS = [
  { id: '1', nom: 'Développement mobile' },
  { id: '2', nom: 'Big Data' },
  { id: '3', nom: 'Machine Learning' },
  { id: '4', nom: 'Internet des objets' },
  { id: '5', nom: 'Sécurité informatique' },
];

export default function App() {
  const [texte, setTexte] = useState('');
  const visibles = COURS.filter((c) => c.nom.toLowerCase().includes(texte.toLowerCase()));

  return (
    <View style={styles.page}>
      <TextInput style={styles.champ} placeholder="Chercher un cours" value={texte} onChangeText={setTexte} />
      <FlatList
        data={visibles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Text style={styles.ligne}>{item.nom}</Text>}
        ListEmptyComponent={<Text style={styles.ligne}>Rien trouvé</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 20, paddingTop: 40 },
  champ: { borderWidth: 1, borderColor: '#999', borderRadius: 10, padding: 12, marginBottom: 12 },
  ligne: { padding: 14, fontSize: 16, borderBottomWidth: 1, borderColor: '#ddd' },
});
` } },
  { id: 'effet', nom: 'Un appel au serveur', files: { 'App.jsx': `import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';

export default function App() {
  const [users, setUsers] = useState([]);
  const [attente, setAttente] = useState(true);

  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then((reponse) => reponse.json())
      .then((data) => setUsers(data))
      .catch((erreur) => console.log(erreur.message))
      .finally(() => setAttente(false));
  }, []);

  if (attente) return <ActivityIndicator size="large" style={{ flex: 1 }} />;

  return (
    <FlatList
      style={styles.page}
      data={users}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <View style={styles.carte}>
          <Text style={styles.nom}>{item.name}</Text>
          <Text>{item.email}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 20 },
  carte: { padding: 16, marginBottom: 12, borderRadius: 12, backgroundColor: '#eef' },
  nom: { fontSize: 17, fontWeight: 'bold' },
});
` } },
  { id: 'navigation', nom: 'Deux écrans', files: { 'App.jsx': `import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Accueil from './Accueil';
import Fiche from './Fiche';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Accueil">
        <Stack.Screen name="Accueil" component={Accueil} />
        <Stack.Screen name="Fiche" component={Fiche} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
`, 'Accueil.jsx': `import React from 'react';
import { View, Button } from 'react-native';

export default function Accueil({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 30, gap: 14 }}>
      <Button title="Leila" onPress={() => navigation.navigate('Fiche', { nom: 'Leila', age: 21 })} />
      <Button title="Salah" onPress={() => navigation.navigate('Fiche', { nom: 'Salah', age: 23 })} />
    </View>
  );
}
`, 'Fiche.jsx': `import React from 'react';
import { View, Text, Button } from 'react-native';

export default function Fiche({ route, navigation }) {
  const { nom, age } = route.params;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 }}>
      <Text style={{ fontSize: 28 }}>{nom}, {age} ans</Text>
      <Button title="Retour" onPress={() => navigation.goBack()} />
    </View>
  );
}
` } },
  { id: 'redux', nom: 'Un panier avec Redux', files: { 'App.jsx': `import React from 'react';
import { View, Text, Button } from 'react-native';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, ajouter, vider } from './store';

function Panier() {
  const articles = useSelector((state) => state.panier.articles);
  const dispatch = useDispatch();

  return (
    <View style={{ flex: 1, padding: 30, gap: 14 }}>
      <Text style={{ fontSize: 24 }}>Panier : {articles.length}</Text>
      {articles.map((a, i) => <Text key={i}>{a}</Text>)}
      <Button title="Ajouter un café" onPress={() => dispatch(ajouter('Café'))} />
      <Button title="Ajouter un thé" onPress={() => dispatch(ajouter('Thé'))} />
      <Button title="Vider" onPress={() => dispatch(vider())} />
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Panier />
    </Provider>
  );
}
`, 'store.js': `import { configureStore, createSlice } from '@reduxjs/toolkit';

const panierSlice = createSlice({
  name: 'panier',
  initialState: { articles: [] },
  reducers: {
    ajouter: (state, action) => {
      state.articles.push(action.payload);
    },
    vider: (state) => {
      state.articles = [];
    },
  },
});

export const { ajouter, vider } = panierSlice.actions;
export const store = configureStore({ reducer: { panier: panierSlice.reducer } });
` } },
  { id: 'vide', nom: 'Page blanche', files: { 'App.jsx': `import React from 'react';
import { View, Text } from 'react-native';

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Bonjour</Text>
    </View>
  );
}
` } },
];
