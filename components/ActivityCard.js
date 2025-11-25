import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

const ActivityCard = ({ title, subtitle, bgColor, avatars }) => (
  <View style={[styles.card, { backgroundColor: bgColor }]}>
    <View style={styles.overlay} />
    <Text style={styles.title} numberOfLines={1}>
      {title}
    </Text>
    <Text style={styles.subtitle} numberOfLines={2}>
      {subtitle}
    </Text>
    <View style={styles.avatars}>
      {avatars.map((uri, index) => (
        <Image 
          key={index}
          source={{ uri }}
          style={[styles.avatar, { marginLeft: index === 0 ? 0 : -10 }]}
        />
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    marginVertical: 16,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  overlay: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  title: { color: 'white', fontWeight: '800', fontSize: 16, letterSpacing: 0.3 },
  subtitle: { color: 'rgba(255,255,255,0.9)', marginTop: 6, fontSize: 12, lineHeight: 18 },
  avatars: {
    flexDirection: 'row',
    marginTop: 14,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: 'white',
  },
});

export default ActivityCard;
