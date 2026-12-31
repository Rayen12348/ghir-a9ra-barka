import { useState } from ⟪'react-native'|'react'⟫;
import { Button, StyleSheet, Text, View } from 'react-native';

export default function Plat(props) {
  const ⟪(quantite, setQuantite)|[quantite, setQuantite]⟫ = useState(1);

  return (
    <View style={⟪carte|styles.carte⟫}>
      ⟪{props.nom}|<Text>{props.nom}</Text>⟫
      <Text>Quantité : {quantite}</Text>
      <Button title="+1" onPress={⟪setQuantite(quantite + 1)|() => setQuantite(quantite + 1)⟫} />
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    ⟪background-color|backgroundColor⟫: 'white',
    padding: ⟪12px|12⟫,
    justifyContent: ⟪center|'center'⟫,
  },
});
