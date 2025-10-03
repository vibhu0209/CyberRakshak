import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';

export default function TermsScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Terms of Service</Text>
        <Text style={styles.paragraph}>
          By using CyberRakshak you agree that results are advisory in nature
          and may not be 100% accurate. Always exercise caution and never share
          OTPs or banking details. We are not responsible for losses resulting
          from user actions. The app and services are provided “as is”.
        </Text>
        <Text style={styles.subtitle}>Use of Service</Text>
        <Text style={styles.paragraph}>
          You may analyze messages for personal safety. Do not misuse or
          attempt to reverse engineer the service. Commercial use requires our
          permission.
        </Text>
        <Text style={styles.subtitle}>Updates</Text>
        <Text style={styles.paragraph}>
          We may update these terms and the service at any time to improve
          security and detection.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a1f44' },
  content: { padding: 20 },
  title: { color: '#d4af37', fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  subtitle: { color: '#d4af37', fontSize: 18, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  paragraph: { color: '#e5e7eb', lineHeight: 22, fontSize: 14 },
});


