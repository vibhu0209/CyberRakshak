import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fraudDetectionService } from '../services/FraudDetectionService';

export default function ReportScreen({ navigation, route }) {
  const { message, sender, prediction } = route.params || {};
  
  const [reportMessage, setReportMessage] = useState(message || '');
  const [reportSender, setReportSender] = useState(sender || '');
  const [selectedCategory, setSelectedCategory] = useState(prediction || 'spam');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const categories = [
    { key: 'spam', label: 'Fraud/Spam', icon: '❌', color: '#e10600' },
    { key: 'ham', label: 'Safe/Legitimate', icon: '✅', color: '#138808' },
  ];

  const handleSubmit = async () => {
    if (!reportMessage.trim()) {
      Alert.alert('Error', 'Please enter a message to report');
      return;
    }

    setLoading(true);

    try {
      const result = await fraudDetectionService.reportFraud(
        reportMessage,
        reportSender || 'Unknown',
        selectedCategory
      );

      if (result.success) {
        setSubmitted(true);
        Alert.alert(
          'Report Submitted',
          result.synced 
            ? 'Thank you for reporting! Your feedback helps improve fraud detection.'
            : 'Report saved locally. Will sync when online.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to submit report. Please try again.');
      }
    } catch (error) {
      console.error('Report submission error:', error);
      Alert.alert('Error', 'An error occurred while submitting the report.');
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryButton = (category) => {
    const isSelected = selectedCategory === category.key;
    
    return (
      <TouchableOpacity
        key={category.key}
        style={[
          styles.categoryButton,
          isSelected && { backgroundColor: category.color },
        ]}
        onPress={() => setSelectedCategory(category.key)}
      >
        <Text style={styles.categoryIcon}>{category.icon}</Text>
        <Text
          style={[
            styles.categoryLabel,
            isSelected && styles.categoryLabelSelected,
          ]}
        >
          {category.label}
        </Text>
      </TouchableOpacity>
    );
  };

  if (submitted) {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={80} color="#138808" />
          <Text style={styles.successTitle}>Report Submitted!</Text>
          <Text style={styles.successMessage}>
            Thank you for helping improve fraud detection. Your report has been recorded.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="flag" size={32} color="#d4af37" />
          <Text style={styles.headerTitle}>Report Message</Text>
          <Text style={styles.headerSubtitle}>
            Help us improve fraud detection by reporting suspicious or legitimate messages
          </Text>
        </View>

        {/* Message Input */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Message Text *</Text>
          <TextInput
            style={styles.messageInput}
            value={reportMessage}
            onChangeText={setReportMessage}
            placeholder="Paste the message you want to report..."
            placeholderTextColor="#666"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Sender Input */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Sender Number/Name</Text>
          <TextInput
            style={styles.senderInput}
            value={reportSender}
            onChangeText={setReportSender}
            placeholder="e.g., +91-9876543210, VM-SBI"
            placeholderTextColor="#666"
            keyboardType="phone-pad"
          />
        </View>

        {/* Category Selection */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Category *</Text>
          <Text style={styles.labelSubtext}>
            Is this message fraud/spam or safe/legitimate?
          </Text>
          
          <View style={styles.categoryContainer}>
            {categories.map(renderCategoryButton)}
          </View>
        </View>

        {/* Guidelines */}
        <View style={styles.guidelinesSection}>
          <Text style={styles.guidelinesTitle}>Reporting Guidelines</Text>
          
          <View style={styles.guidelineItem}>
            <Ionicons name="shield-checkmark" size={20} color="#138808" />
            <Text style={styles.guidelineText}>
              Report messages that ask for personal information, bank details, or OTP
            </Text>
          </View>
          
          <View style={styles.guidelineItem}>
            <Ionicons name="shield-checkmark" size={20} color="#138808" />
            <Text style={styles.guidelineText}>
              Report messages with suspicious links or urgent/scam language
            </Text>
          </View>
          
          <View style={styles.guidelineItem}>
            <Ionicons name="shield-checkmark" size={20} color="#138808" />
            <Text style={styles.guidelineText}>
              Report legitimate messages that were incorrectly flagged as fraud
            </Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading || !reportMessage.trim()}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Ionicons name="send" size={24} color="#000" />
              <Text style={styles.submitButtonText}>Submit Report</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Privacy Note */}
        <View style={styles.privacyNote}>
          <Ionicons name="lock-closed" size={16} color="#666" />
          <Text style={styles.privacyText}>
            Your report is anonymous and helps improve fraud detection for everyone
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1f44',
  },
  content: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d4af37',
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  inputSection: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#d4af37',
    marginBottom: 8,
  },
  labelSubtext: {
    fontSize: 12,
    color: '#ccc',
    marginBottom: 15,
  },
  messageInput: {
    backgroundColor: '#1a2f54',
    color: '#fff',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#3a4f74',
    minHeight: 100,
  },
  senderInput: {
    backgroundColor: '#1a2f54',
    color: '#fff',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#3a4f74',
  },
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 8,
    backgroundColor: '#1a2f54',
    borderWidth: 2,
    borderColor: '#3a4f74',
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ccc',
  },
  categoryLabelSelected: {
    color: '#fff',
  },
  guidelinesSection: {
    backgroundColor: '#1a2f54',
    padding: 20,
    borderRadius: 12,
    marginBottom: 25,
  },
  guidelinesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d4af37',
    marginBottom: 15,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  guidelineText: {
    flex: 1,
    fontSize: 14,
    color: '#ccc',
    marginLeft: 10,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: '#d4af37',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#d4af37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    backgroundColor: '#1a2f54',
    borderRadius: 8,
  },
  privacyText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    textAlign: 'center',
    flex: 1,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#138808',
    marginTop: 20,
    marginBottom: 15,
  },
  successMessage: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: '#d4af37',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
