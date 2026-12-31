import { Button } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useDispatch, useSelector } from 'react-redux';

const Stack = createStackNavigator();

function LoginScreen() {
  const dispatch = useDispatch();
  const connecter = () =>
    dispatch({ type: 'SET_USER', payload: { name: 'Ali', logged: true } });
  return <Button title="Se connecter" onPress={connecter} />;
}

function HomeScreen() {
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const quitter = () => dispatch({ type: 'SET_USER', payload: { name: '', logged: false } });
  return <Button title={'Quitter ' + user.name} onPress={quitter} />;
}

export default function Racine() {
  const user = useSelector((state) => state.user);
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user.logged ? (
          <Stack.Screen name="Home" component={HomeScreen} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
