import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';

export default function PrivacyPolicy() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.paragraph}>
          CyberRakshak is designed with privacy first. We analyze message text
          and sender information to detect fraud. We do not sell personal data.
          When you use online analysis, the message you analyze is sent to our
          server over HTTPS solely for classification and safety improvement.
        </Text>
        <Text style={styles.subtitle}>What We Store</Text>
        <Text style={styles.paragraph}>
          - Message and sender you analyzed (only when online analysis is used).
          {'\n'}- Your reports marked as Fraud or Safe.
          {'\n'}- Aggregated statistics (no profiles).
        </Text>
        <Text style={styles.subtitle}>Your Control</Text>
        <Text style={styles.paragraph}>
          - You can clear local history anytime in Settings.
          {'\n'}- Reports are anonymous and used to improve detection.
        </Text>
        <Text style={styles.subtitle}>Contact</Text>
        <Text style={styles.paragraph}>
          For privacy questions: support@cyberrakshak.com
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


