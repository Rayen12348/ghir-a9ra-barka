import { Button, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function HomeScreen({ navigation }) {
  return (
    <View>
      <Text>Accueil</Text>
      <Button title="Voir" onPress={() => navigation.navigate('Details', { userId: 4 })} />
    </View>
  );
}

function DetailsScreen({ route, navigation }) {
  const { userId } = route.params;
  return (
    <View>
      <Text>Utilisateur {userId}</Text>
      <Button title="Retour" onPress={() => navigation.goBack()} />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Details" component={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
