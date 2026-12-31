import { StyleSheet, Text, View } from 'react-native';

export default function Carte() {
  return (
    <View style={styles.ecran}>
      <View style={styles.entete}><Text>Titre</Text></View>
      <View style={styles.corps}>
        <View style={styles.menu} />
        <View style={styles.plats} />
      </View>
      <View style={styles.barre}>
        <View style={styles.bouton} />
        <View style={styles.bouton} />
        <View style={styles.bouton} />
      </View>
      <View style={styles.plus}><Text>+</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  entete: { height: 60, justifyContent: 'center', alignItems: 'center' },
  corps: { flex: 1, flexDirection: 'row' },
  menu: { width: '25%' },
  plats: { flex: 1 },
  barre: {
    height: 70,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  bouton: { width: 60, height: 40 },
  plus: { position: 'absolute', right: 20, bottom: 90, width: 56, height: 56 },
});
