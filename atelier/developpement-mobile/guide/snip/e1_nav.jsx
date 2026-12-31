import { Button, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const livres = [
  { id: '1', titre: 'Le Petit Prince', auteur: 'Saint-Exupéry' },
  { id: '2', titre: 'Les Misérables', auteur: 'Victor Hugo' },
];

const Stack = ⟦createStackNavigator()⟧;

function LivresScreen({ ⟦navigation⟧ }) {
  return (
    <FlatList
      ⟦data⟧={livres}
      keyExtractor={(item) => ⟦item.id⟧}
      ⟦renderItem⟧={({ item }) => (
        <TouchableOpacity onPress={() => navigation.⟦navigate⟧('Details', { livre: ⟦item⟧ })}>
          <Text>{item.titre}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

function DetailsScreen({ route, navigation }) {
  const { livre } = ⟦route.params⟧;
  return (
    <View>
      <Text>Auteur : {livre.auteur}</Text>
      <Button title="Retour" onPress={() => ⟦navigation.goBack()⟧} />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Livres" component={LivresScreen} />
        <Stack.Screen name="Details" ⟦component⟧={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
