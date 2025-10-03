import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';

export default function HowItWorks() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>How CyberRakshak Works</Text>
        <Text style={styles.paragraph}>
          CyberRakshak analyzes SMS content and sender information using a
          machine learning model trained on Indian fraud patterns. It also
          applies offline rules to detect suspicious URLs, urgency keywords
          (loan, lottery, subsidy), account masking (XXXX1234), and scammy
          sender prefixes. Results are shown instantly with a confidence score
          and a simple reason.
        </Text>
        <Text style={styles.subtitle}>Online vs Offline</Text>
        <Text style={styles.paragraph}>
          When internet is available, the app calls our FastAPI server for a
          full ML classification. If you are offline, CyberRakshak uses local
          pattern matching to keep you protected.
        </Text>
        <Text style={styles.subtitle}>Community Reports</Text>
        <Text style={styles.paragraph}>
          You can report any message as Fraud or Safe. Reports are synced to
          the server and help improve the model for everyone.
        </Text>
        <Text style={styles.subtitle}>Voice Alerts</Text>
        <Text style={styles.paragraph}>
          For high‑risk messages, the app speaks a Hindi safety warning so that
          users who prefer audio guidance can stay protected.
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


