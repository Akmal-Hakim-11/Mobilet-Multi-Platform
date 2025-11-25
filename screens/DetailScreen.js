import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export default function DetailScreen({ navigation }) {
  const [dailyLimitEnabled, setDailyLimitEnabled] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.backText}>← Kembali</Text>
        </TouchableOpacity>

        <View style={styles.headerSection}>
          <View style={styles.headerCircle} />
          <Text style={styles.title}>Rp 78.600</Text>
          <Text style={styles.subtitle}>Total pendapatan</Text>
        </View>

        <View style={[styles.card, styles.statsCard]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Statistik Bulanan</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>+20%</Text>
            </View>
          </View>
          <Text style={styles.cardSub}>Performa lebih baik dari bulan lalu</Text>
        </View>

        <View style={styles.row}>
          <View style={[styles.box, styles.earningBox, styles.boxFirst]}>
            <View style={styles.boxIcon}>
              <Text style={styles.boxIconText}>💰</Text>
            </View>
            <Text style={styles.boxLabel}>Pendapatan</Text>
            <Text style={styles.boxAmount}>Rp 58.560</Text>
          </View>
          <View style={[styles.box, styles.spendingBox]}>
            <View style={styles.boxIcon}>
              <Text style={styles.boxIconText}>💸</Text>
            </View>
            <Text style={styles.boxLabel}>Pengeluaran</Text>
            <Text style={[styles.boxAmount, styles.spendingAmount]}>Rp 20.000</Text>
          </View>
        </View>

        <View style={styles.dailyLimitCard}>
          <View style={styles.dailyLimitContent}>
            <View style={styles.dailyLimitInfo}>
              <Text style={styles.dailyLimitTitle}>Batas Harian</Text>
              <Text style={styles.dailyLimitSubtitle}>Atur batas pengeluaran per hari</Text>
            </View>
            <TouchableOpacity 
              onPress={() => setDailyLimitEnabled(!dailyLimitEnabled)}
              style={[
                styles.toggleContainer,
                dailyLimitEnabled && styles.toggleContainerActive
              ]}
              activeOpacity={0.85}
            >
              <View style={[
                styles.toggleCircle,
                dailyLimitEnabled && styles.toggleCircleActive
              ]} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  backBtn: {
    marginBottom: 24,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 16,
    color: '#1565C0',
    fontWeight: '700',
  },
  headerSection: {
    marginBottom: 28,
    position: 'relative',
  },
  headerCircle: {
    position: 'absolute',
    right: -30,
    top: -20,
    width: 120,
    height: 120,
    backgroundColor: '#E7F0FF',
    borderRadius: 60,
  },
  title: {
    fontSize: width < 375 ? 34 : 42,
    fontWeight: '800',
    color: '#2D2D40',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '600',
  },
  card: {
    borderRadius: 22,
    marginBottom: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  statsCard: {
    backgroundColor: '#1565C0',
    padding: 22,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    color: 'white',
    fontWeight: '800',
    fontSize: 20,
    letterSpacing: 0.3,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontWeight: '800',
    fontSize: 14,
  },
  cardSub: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  box: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  boxFirst: {
    marginRight: 12,
  },
  earningBox: {
    backgroundColor: '#DCF7E0',
  },
  spendingBox: {
    backgroundColor: '#FFE6E6',
  },
  boxIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  boxIconText: {
    fontSize: 24,
  },
  boxLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '700',
    marginBottom: 8,
  },
  boxAmount: {
    fontWeight: '800',
    fontSize: width < 375 ? 20 : 24,
    color: '#2D2D40',
    letterSpacing: -0.5,
  },
  spendingAmount: {
    color: '#E60000',
  },
  dailyLimitCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    marginTop: 8,
  },
  dailyLimitContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dailyLimitInfo: {
    flex: 1,
    marginRight: 16,
  },
  dailyLimitTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2D2D40',
    marginBottom: 4,
  },
  dailyLimitSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  toggleContainer: {
    width: 56,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  toggleContainerActive: {
    backgroundColor: '#1565C0',
  },
  toggleCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    alignSelf: 'flex-start',
  },
  toggleCircleActive: {
    alignSelf: 'flex-end',
  },
});
