import React from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';

export default function ContactSupport() {
  const openMail = () => Linking.openURL('mailto:support@cyberrakshak.com?subject=Support%20Request');
  const openSite = () => Linking.openURL('https://example.com/support');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Contact Support</Text>
        <Text style={styles.paragraph}>
          Need help or want to report an issue? Reach out to us and we’ll get
          back as soon as possible.
        </Text>

        <TouchableOpacity style={styles.button} onPress={openMail}>
          <Text style={styles.buttonText}>Email: support@cyberrakshak.com</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={openSite}>
          <Text style={styles.buttonText}>Open Support Page</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a1f44' },
  content: { padding: 20 },
  title: { color: '#d4af37', fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  paragraph: { color: '#e5e7eb', lineHeight: 22, fontSize: 14, marginBottom: 16 },
  button: { backgroundColor: '#1a2f54', padding: 16, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#3a4f74' },
  buttonText: { color: '#d4af37', fontWeight: '600' },
});


