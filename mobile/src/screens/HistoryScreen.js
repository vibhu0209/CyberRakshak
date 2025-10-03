import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fraudDetectionService } from '../services/FraudDetectionService';
import LanguageService from '../services/LanguageService';

export default function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all'); // all, spam, ham
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    LanguageService.initializeLanguage();
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const historyData = await fraudDetectionService.getHistory();
      setHistory(historyData);
    } catch (error) {
      console.error('Error loading history:', error);
      Alert.alert('Error', 'Failed to load history');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const clearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all analysis history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            const success = await fraudDetectionService.clearHistory();
            if (success) {
              setHistory([]);
              Alert.alert('Success', 'History cleared successfully');
            } else {
              Alert.alert('Error', 'Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const getFilteredHistory = () => {
    if (filter === 'all') return history;
    return history.filter(item => item.prediction === filter);
  };

  const renderHistoryItem = ({ item }) => {
    const isSpam = item.prediction === 'spam';
    const itemColor = isSpam ? '#e10600' : '#138808';
    const itemIcon = isSpam ? '❌' : '✅';

    return (
      <TouchableOpacity
        style={[styles.historyItem, { borderLeftColor: itemColor }]}
        onPress={() => {
          // Navigate back to home with pre-filled data
          navigation.navigate('Home', {
            message: item.message,
            sender: item.sender,
          });
        }}
      >
        <View style={styles.historyHeader}>
          <Text style={styles.historyIcon}>{itemIcon}</Text>
          <View style={styles.historyInfo}>
            <Text style={[styles.historyPrediction, { color: itemColor }]}>
              {isSpam ? 'Fraud Detected' : 'Safe Message'}
            </Text>
            <Text style={styles.historySender}>{item.sender}</Text>
          </View>
          <View style={styles.historyMeta}>
            <Text style={styles.historyConfidence}>
              {(item.confidence * 100).toFixed(1)}%
            </Text>
            <Text style={styles.historyTime}>
              {new Date(item.timestamp).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <Text style={styles.historyMessage} numberOfLines={2}>
          {item.message}
        </Text>

        <Text style={styles.historyReason}>
          Reason: {item.reason}
        </Text>

        <View style={styles.historyActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.reportButton]}
            onPress={() => navigation.navigate('Report', {
              message: item.message,
              sender: item.sender,
              prediction: item.prediction,
            })}
          >
            <Ionicons name="flag" size={16} color="#fff" />
            <Text style={styles.actionButtonText}>{LanguageService.getText('report')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.shareButton]}
            onPress={async () => {
              try {
                const shareText = `CyberRakshak Analysis Result:
Message: ${item.message}
Sender: ${item.sender}
Result: ${isSpam ? 'Fraud Detected' : 'Safe Message'}
Confidence: ${(item.confidence * 100).toFixed(1)}%
Reason: ${item.reason}

Download CyberRakshak for fraud protection!`;

                if (await Sharing.isAvailableAsync()) {
                  await Sharing.shareAsync(shareText, {
                    mimeType: 'text/plain',
                    dialogTitle: 'Share Analysis Result',
                  });
                }
              } catch (e) {
                Alert.alert(LanguageService.getText('error'), 'Unable to share at the moment');
              }
            }}
          >
            <Ionicons name="share" size={16} color="#fff" />
            <Text style={styles.actionButtonText}>{LanguageService.getText('share')}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="time-outline" size={64} color="#666" />
      <Text style={styles.emptyStateText}>{LanguageService.getText('noHistory')}</Text>
      <Text style={styles.emptyStateSubtext}>
        Analyze some messages to see them here
      </Text>
    </View>
  );

  const getStats = () => {
    const total = history.length;
    const spam = history.filter(item => item.prediction === 'spam').length;
    const ham = history.filter(item => item.prediction === 'ham').length;
    return { total, spam, ham };
  };

  const stats = getStats();

  return (
    <View style={styles.container}>
      {/* Stats Header */}
      <View style={styles.statsHeader}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#e10600' }]}>{stats.spam}</Text>
          <Text style={styles.statLabel}>{LanguageService.getText('fraud')}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#138808' }]}>{stats.ham}</Text>
          <Text style={styles.statLabel}>{LanguageService.getText('safe')}</Text>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterButtonText, filter === 'all' && styles.filterButtonTextActive]}>
            {LanguageService.getText('all')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'spam' && styles.filterButtonActive]}
          onPress={() => setFilter('spam')}
        >
          <Text style={[styles.filterButtonText, filter === 'spam' && styles.filterButtonTextActive]}>
            {LanguageService.getText('fraud')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'ham' && styles.filterButtonActive]}
          onPress={() => setFilter('ham')}
        >
          <Text style={[styles.filterButtonText, filter === 'ham' && styles.filterButtonTextActive]}>
            {LanguageService.getText('safe')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* History List */}
      <FlatList
        data={getFilteredHistory()}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        style={styles.historyList}
        contentContainerStyle={styles.historyListContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#d4af37"
          />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Clear Button */}
      {history.length > 0 && (
        <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
          <Ionicons name="trash-outline" size={20} color="#e10600" />
          <Text style={styles.clearButtonText}>Clear History</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2E7D32', // Trustworthy green
  },
  statsHeader: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    padding: 20,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#E8F5E8',
    marginTop: 4,
    fontWeight: '600',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 15,
    justifyContent: 'space-around',
  },
  filterButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#66BB6A',
    borderWidth: 2,
    borderColor: '#81C784',
  },
  filterButtonActive: {
    backgroundColor: '#FF6F00',
    borderColor: '#FF8F00',
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  historyList: {
    flex: 1,
  },
  historyListContent: {
    padding: 20,
  },
  historyItem: {
    backgroundColor: '#1a2f54',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderLeftWidth: 4,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  historyIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyPrediction: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  historySender: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 2,
  },
  historyMeta: {
    alignItems: 'flex-end',
  },
  historyConfidence: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d4af37',
  },
  historyTime: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  historyMessage: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  historyReason: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 10,
    fontStyle: 'italic',
  },
  historyActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: 80,
    justifyContent: 'center',
  },
  reportButton: {
    backgroundColor: '#e10600',
  },
  shareButton: {
    backgroundColor: '#138808',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ccc',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a2f54',
    padding: 15,
    margin: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e10600',
  },
  clearButtonText: {
    color: '#e10600',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
