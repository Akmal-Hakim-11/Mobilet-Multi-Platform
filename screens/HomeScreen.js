import React, { useState, useRef, useEffect } from 'react';
import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity, FlatList, ScrollView, Dimensions, ActivityIndicator, Animated, Platform, TextInput } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import BillCard from '../components/BillCard';
import ActivityCard from '../components/ActivityCard';
import { getTransactions, groupTransactionsByPeriod, rupiahSigned, sumEarnings, filterTransactionsByPeriod, groupTransactionsByDay, formatDateDisplay } from '../services/transactions';
import { initializeBills, addBill, updateBill, deleteBill } from '../store/slices/billsSlice';
import { setTransactions } from '../store/slices/transactionsSlice';
import { selectFilteredTransactionsByPeriodAndSearch, selectTransactionsGroupedByDayWithSearch } from '../store/selectors/transactionsSelectors';

const { width } = Dimensions.get('window');

const CARD_WIDTH = 160;
const CARD_MARGIN = 12;
const CARD_TOTAL_WIDTH = CARD_WIDTH + CARD_MARGIN;

const initialBillsData = [
  { id: '1', date: '22 Juni 2022', title: 'Evernote', amount: '9.500', bgColor: '#1565C0' },
  { id: '2', date: '22 Juni 2022', title: 'Xiaomi TV', amount: '12.500', bgColor: '#00C853' },
  { id: '3', date: '25 Juni 2022', title: 'Netflix', amount: '15.990', bgColor: '#0D47A1' },
  { id: '4', date: '28 Juni 2022', title: 'Spotify', amount: '9.990', bgColor: '#00E676' },
  { id: '5', date: '30 Juni 2022', title: 'Adobe', amount: '22.990', bgColor: '#1976D2' },
];

const activitiesData = [
  {
    id: '1',
    title: 'Dana Amal Afrika',
    subtitle: 'Bantu masyarakat Afrika',
    bgColor: '#00C853',
    avatars: [
      'https://randomuser.me/api/portraits/women/65.jpg',
      'https://randomuser.me/api/portraits/men/43.jpg',
      'https://randomuser.me/api/portraits/women/32.jpg',
    ],
  },
];

const weeks = ['Minggu', 'Bulan', 'Tahun'];
const periodTabs = ['Harian', 'Mingguan', 'Bulanan', 'Tahunan'];

export default function HomeScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const bills = useSelector((state) => state.bills.items);
  const transactions = useSelector((state) => state.transactions.items);

  const [selectedWeek, setSelectedWeek] = useState('Minggu');
  const [selectedPeriod, setSelectedPeriod] = useState('Bulanan');
  const billsListRef = useRef(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allTransactions, setAllTransactions] = useState([]);
  const [periodMap, setPeriodMap] = useState({ Minggu: [], Bulan: [], Tahun: [] });
  const [earningsMap, setEarningsMap] = useState({ Minggu: { total: 0 }, Bulan: { total: 0 }, Tahun: { total: 0 } });
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const fabScale = useRef(new Animated.Value(1)).current;
  const summaryOpacity = useRef(new Animated.Value(0)).current;

  // Initialize bills dari Redux store (hanya sekali saat pertama kali)
  useEffect(() => {
    // Initialize akan di-handle oleh slice jika belum initialized
    dispatch(initializeBills());
  }, [dispatch]);

  // Load transactions - prioritize Redux, then API, then mock
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        let tx = [];
        
        // Prioritize Redux store
        if (transactions && Array.isArray(transactions) && transactions.length > 0) {
          tx = transactions;
        } else {
          // Fallback to API/mock
          tx = await getTransactions();
          // Save to Redux only if we got data from API/mock
          if (tx && tx.length > 0) {
            dispatch(setTransactions(tx));
          }
        }
        
        if (!isMounted) return;
        setAllTransactions(tx);
        const grouped = groupTransactionsByPeriod(tx);
        setPeriodMap(grouped);
        setEarningsMap({
          Minggu: sumEarnings(grouped.Minggu),
          Bulan: sumEarnings(grouped.Bulan),
          Tahun: sumEarnings(grouped.Tahun),
        });
        
        // Animate content in
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(summaryOpacity, {
            toValue: 1,
            duration: 800,
            delay: 200,
            useNativeDriver: true,
          }),
        ]).start();
      } catch (e) {
        console.error('Error loading transactions:', e);
        setError('Gagal memuat transaksi');
      } finally {
        setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [dispatch]);

  // Reload transactions when Redux updates
  useEffect(() => {
    if (transactions && Array.isArray(transactions)) {
      setAllTransactions(transactions);
      const grouped = groupTransactionsByPeriod(transactions);
      setPeriodMap(grouped);
      setEarningsMap({
        Minggu: sumEarnings(grouped.Minggu),
        Bulan: sumEarnings(grouped.Bulan),
        Tahun: sumEarnings(grouped.Tahun),
      });
    }
  }, [transactions]);

  const getTransactionsForSelected = () => periodMap[selectedWeek] || [];

  // Menggunakan selector reselect untuk filter transaksi
  const filteredTransactions = useSelector((state) =>
    selectFilteredTransactionsByPeriodAndSearch(
      state,
      selectedPeriod,
      currentMonth,
      searchQuery
    )
  );

  const getFilteredTransactions = () => {
    // Jika ada search query, gunakan selector reselect
    if (searchQuery && searchQuery.trim() !== '') {
      return filteredTransactions;
    }
    // Jika tidak ada search, gunakan fungsi lama untuk kompatibilitas
    return filterTransactionsByPeriod(allTransactions, selectedPeriod, currentMonth);
  };

  const getSummaryData = () => {
    const filtered = getFilteredTransactions();
    const summary = sumEarnings(filtered);
    return {
      income: summary.income,
      expense: summary.expense,
      balance: summary.total,
    };
  };

  // Menggunakan selector reselect untuk grouped transactions
  const transactionsGroupedByDay = useSelector((state) =>
    selectTransactionsGroupedByDayWithSearch(
      state,
      selectedPeriod,
      currentMonth,
      searchQuery
    )
  );

  const getTransactionsGroupedByDay = () => {
    // Jika ada search query, gunakan selector reselect
    if (searchQuery && searchQuery.trim() !== '') {
      return transactionsGroupedByDay;
    }
    // Jika tidak ada search, gunakan fungsi lama
    const filtered = getFilteredTransactions();
    const grouped = groupTransactionsByDay(filtered);
    // Sort by date (newest first)
    const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b) - new Date(a));
    return sortedDates.map(date => ({
      date,
      transactions: grouped[date],
    }));
  };

  const formatCurrency = (amount) => {
    return Math.round(Math.abs(amount)).toLocaleString('id-ID').replace(/,/g, '.');
  };

  const getMonthYearDisplay = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${monthNames[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;
  };

  const changeMonth = (direction) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(currentMonth.getMonth() + direction);
    setCurrentMonth(newDate);
  };

  // Navigation responses (save/delete bill) dengan Redux
  useEffect(() => {
    if (route.params?.savedBill) {
      const { savedBill, isEdit } = route.params;
      if (isEdit) {
        dispatch(updateBill(savedBill));
      } else {
        dispatch(addBill(savedBill));
      }
      navigation.setParams({ savedBill: undefined, isEdit: undefined });
    }
  }, [route.params?.savedBill, navigation, dispatch]);

  useEffect(() => {
    if (route.params?.deletedBillId) {
      const { deletedBillId } = route.params;
      dispatch(deleteBill(deletedBillId));
      navigation.setParams({ deletedBillId: undefined });
    }
  }, [route.params?.deletedBillId, navigation, dispatch]);

  const navigateToForm = (bill = null) => {
    navigation.navigate('Form', {
      bill,
    });
  };

  const navigateToTransactionForm = () => {
    // Animate FAB press
    Animated.sequence([
      Animated.timing(fabScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fabScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    setTimeout(() => {
      navigation.navigate('TransactionForm');
    }, 150);
  };

  const navigateToEditTransaction = (transaction) => {
    navigation.navigate('EditTransaction', {
      transaction,
    });
  };

  const summary = getSummaryData();
  const transactionsByDay = getTransactionsGroupedByDay();

  return (
    <SafeAreaView style={styles.container}>
      {/* Red Header */}
      <View style={styles.redHeader}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.monthNavButton}>
            <Text style={styles.monthNavIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.monthYearText}>{getMonthYearDisplay()}</Text>
          <TouchableOpacity onPress={() => changeMonth(1)} style={styles.monthNavButton}>
            <Text style={styles.monthNavIcon}>→</Text>
          </TouchableOpacity>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={[styles.headerIcon, { marginLeft: 12 }]}>
              <Text style={styles.headerIconText}>⬇</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.headerIcon, { marginLeft: 12 }]}>
              <Text style={styles.headerIconText}>⚙</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.headerIcon, { marginLeft: 12 }]}>
              <Text style={styles.headerIconText}>⋮</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Period Tabs */}
        <View style={styles.periodTabsContainer}>
          {periodTabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setSelectedPeriod(tab)}
              style={styles.periodTab}
            >
              <Text style={[
                styles.periodTabText,
                selectedPeriod === tab && styles.periodTabTextActive
              ]}>
                {tab}
              </Text>
              {selectedPeriod === tab && <View style={styles.periodTabUnderline} />}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Cari transaksi..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.searchClearButton}
              activeOpacity={0.7}
            >
              <Text style={styles.searchClearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Summary Section */}
        <Animated.View 
          style={[
            styles.summaryContainer,
            {
              opacity: summaryOpacity,
              transform: [{ translateY: summaryOpacity.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              })}],
            }
          ]}
        >
          <View style={[styles.summaryCard, { marginRight: 6 }]}>
            <View style={styles.summaryIconContainer}>
              <Text style={styles.summaryIcon}>💰</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Pemasukan</Text>
              <Text style={styles.summaryIncomeValue}>Rp {formatCurrency(summary.income)}</Text>
            </View>
          </View>
          <View style={[styles.summaryCard, { marginHorizontal: 6 }]}>
            <View style={[styles.summaryIconContainer, styles.summaryIconExpense]}>
              <Text style={styles.summaryIcon}>💸</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Pengeluaran</Text>
              <Text style={styles.summaryExpenseValue}>Rp {formatCurrency(summary.expense)}</Text>
            </View>
          </View>
          <View style={[styles.summaryCard, styles.summaryCardBalance, { marginLeft: 6 }]}>
            <View style={[styles.summaryIconContainer, styles.summaryIconBalance]}>
              <Text style={styles.summaryIcon}>💳</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Saldo</Text>
              <Text style={styles.summaryBalanceValue}>Rp {formatCurrency(summary.balance)}</Text>
            </View>
          </View>
        </Animated.View>

        {loading ? (
          <View style={{ paddingVertical: 20 }}>
            <ActivityIndicator color="#0D47A1" />
          </View>
        ) : error ? (
          <Text style={{ color: 'red', marginBottom: 12, paddingHorizontal: 20 }}>{error}</Text>
        ) : null}

        {/* Transactions List */}
        <Animated.View 
          style={[
            styles.transactionsListContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }
          ]}
        >
          {transactionsByDay.map((dayGroup, dayIndex) => {
            const dateInfo = formatDateDisplay(dayGroup.date);
            const daySummary = sumEarnings(dayGroup.transactions);
            
            return (
              <View key={dayGroup.date} style={styles.dayGroup}>
                <View style={styles.dayHeader}>
                  <View style={styles.dayNumberContainer}>
                    <View style={styles.dayNumberCircle}>
                      <Text style={styles.dayNumber}>{dateInfo.day}</Text>
                    </View>
                    <View style={[styles.dayInfoPill, { marginLeft: 12 }]}>
                      <Text style={styles.dayInfoText}>{dateInfo.formatted} {dateInfo.dayName}</Text>
                    </View>
                  </View>
                  <View style={styles.daySummary}>
                    {daySummary.income > 0 && (
                      <View style={styles.daySummaryItem}>
                        <View style={[styles.daySummaryDotIncome, { marginRight: 6 }]} />
                        <Text style={styles.dayIncome}>Rp {formatCurrency(daySummary.income)}</Text>
                      </View>
                    )}
                    {daySummary.expense > 0 && (
                      <View style={styles.daySummaryItem}>
                        <View style={[styles.daySummaryDotExpense, { marginRight: 6 }]} />
                        <Text style={styles.dayExpense}>Rp {formatCurrency(daySummary.expense)}</Text>
                      </View>
                    )}
                  </View>
                </View>
                
                <View style={styles.transactionsCard}>
                  {dayGroup.transactions.map((tx, txIndex) => (
                    <TouchableOpacity
                      key={tx.id}
                      style={[
                        styles.transactionItem,
                        txIndex === dayGroup.transactions.length - 1 && styles.transactionItemLast
                      ]}
                      activeOpacity={0.7}
                      onPress={() => navigateToEditTransaction(tx)}
                    >
                      <View style={styles.transactionIconWrapper}>
                        <View style={[
                          styles.transactionIconCircle,
                          tx.type === 'income' ? styles.transactionIconCircleIncome : styles.transactionIconCircleExpense
                        ]}>
                          <Text style={styles.transactionIconEmoji}>{tx.icon || (tx.type === 'income' ? '💰' : '💸')}</Text>
                        </View>
                      </View>
                      <View style={styles.transactionLeft}>
                        <Text style={styles.transactionCategory}>{tx.category || tx.title}</Text>
                        <Text style={styles.transactionDescription}>{tx.title}</Text>
                      </View>
                      <Text style={[
                        styles.transactionAmount,
                        tx.type === 'income' ? styles.transactionAmountIncome : styles.transactionAmountExpense
                      ]}>
                        {tx.type === 'income' ? '+' : '-'}Rp {formatCurrency(tx.amount)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          })}
          
          {transactionsByDay.length === 0 && !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>Tidak ada transaksi</Text>
            </View>
          )}
        </Animated.View>

        {/* Bills Section (keep existing) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tagihan Mendatang</Text>
          <TouchableOpacity
            onPress={() => navigateToForm()}
            style={styles.addButton}
            activeOpacity={0.7}
          >
            <Text style={styles.addButtonText}>+ Tambah</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          ref={billsListRef}
          horizontal
          data={bills}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BillCard
              {...item}
              onPress={() => navigateToForm(item)}
              onDelete={() => {
                dispatch(deleteBill(item.id));
              }}
            />
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.billsListContent}
          style={styles.billsList}
          snapToInterval={CARD_TOTAL_WIDTH}
          decelerationRate="fast"
          snapToAlignment="start"
          getItemLayout={(data, index) => ({
            length: CARD_TOTAL_WIDTH,
            offset: CARD_TOTAL_WIDTH * index,
            index,
          })}
        />

      </ScrollView>

      {/* Floating Action Button */}
      <Animated.View
        style={[
          styles.fabContainer,
          {
            transform: [{ scale: fabScale }],
          }
        ]}
      >
        <TouchableOpacity
          style={styles.fab}
          onPress={navigateToTransactionForm}
          activeOpacity={0.9}
        >
          <View style={styles.fabInner}>
            <Text style={styles.fabIcon}>+</Text>
          </View>
          <View style={styles.fabRipple} />
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F8' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2D2D40',
    letterSpacing: 0.4,
  },
  profile: { 
    backgroundColor: '#eee', 
    borderRadius: 20, 
    width: 44, 
    height: 44, 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  profilePic: { 
    width: 32, 
    height: 32, 
    backgroundColor: '#999', 
    borderRadius: 16 
  },

  balanceCard: {
    backgroundColor: '#111827',
    borderRadius: 22,
    padding: 20,
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  balanceDecor: {
    position: 'absolute',
    right: -30,
    top: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)'
  },
  balanceAmount: {
    color: 'white',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.2,
    marginBottom: 6,
  },
  balanceSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
  },

  toggleContainer: { 
    flexDirection: 'row', 
    marginBottom: 28, 
    backgroundColor: '#eee', 
    borderRadius: 20,
    padding: 4,
  },
  toggleBtn: { 
    paddingVertical: 10, 
    paddingHorizontal: 28, 
    borderRadius: 16,
    flex: 1,
    alignItems: 'center',
  },
  toggleBtnActive: { 
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: { 
    color: '#999', 
    fontWeight: '600',
    fontSize: 14,
  },
  toggleTextActive: { 
    color: '#2D2D40',
    fontWeight: '700',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: { 
    fontWeight: '700', 
    fontSize: 18, 
    color: '#2D2D40',
    letterSpacing: 0.2,
  },
  addButton: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: '#1565C0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.3,
  },
  billsList: { 
    marginBottom: 24,
  },
  billsListContent: { 
    paddingRight: 20,
    paddingLeft: 2,
  },

  transactionsContainer: {
    marginBottom: 24,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  incomeIcon: {
    backgroundColor: '#C8E6C9',
  },
  expenseIcon: {
    backgroundColor: '#FFE6E6',
  },
  transactionIcon: {
    fontSize: 24,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: width < 375 ? 15 : 17,
    fontWeight: '600',
    color: '#2D2D40',
    marginBottom: 5,
    letterSpacing: 0.1,
  },
  transactionDate: {
    fontSize: 13,
    color: '#999',
    fontWeight: '500',
  },
  transactionAmount: {
    fontSize: width < 375 ? 17 : 19,
    fontWeight: 'bold',
    letterSpacing: 0.2,
  },
  incomeAmount: {
    color: '#4CAF50', // Green sesuai logo
  },
  expenseAmount: {
    color: '#F44336', // Red untuk expense
  },
  // New styles for transaction view
  redHeader: {
    backgroundColor: '#0D47A1', // Dark blue sesuai logo
    paddingTop: 50,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  monthNavButton: {
    padding: 8,
  },
  monthNavIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  monthYearText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerIcons: {
    flexDirection: 'row',
  },
  headerIcon: {
    padding: 4,
  },
  headerIconText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  periodTabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  periodTab: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 8,
  },
  periodTabText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '600',
  },
  periodTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  periodTabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  summaryCardBalance: {
    backgroundColor: '#F8F9FA',
    borderColor: '#E0E0E0',
    borderWidth: 1.5,
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryIconExpense: {
    backgroundColor: '#FFEBEE',
  },
  summaryIconBalance: {
    backgroundColor: '#E3F2FD',
  },
  summaryIcon: {
    fontSize: 24,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 6,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  summaryIncomeValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#4CAF50', // Green sesuai logo
    letterSpacing: 0.2,
  },
  summaryExpenseValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F44336', // Red untuk expense
    letterSpacing: 0.2,
  },
  summaryBalanceValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1565C0',
    letterSpacing: 0.2,
  },
  transactionsListContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 100,
  },
  dayGroup: {
    marginBottom: 28,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  dayNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayNumberCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0D47A1', // Dark blue sesuai logo
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0D47A1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  dayNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dayInfoPill: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dayInfoText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '600',
  },
  daySummary: {
    alignItems: 'flex-end',
  },
  daySummaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  daySummaryDotIncome: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  daySummaryDotExpense: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F44336', // Red untuk expense
  },
  dayIncome: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4CAF50',
  },
  dayExpense: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F44336', // Red untuk expense
  },
  transactionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  transactionItemLast: {
    borderBottomWidth: 0,
  },
  transactionIconWrapper: {
    marginRight: 12,
  },
  transactionIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionIconCircleIncome: {
    backgroundColor: '#E8F5E9',
  },
  transactionIconCircleExpense: {
    backgroundColor: '#FFEBEE',
  },
  transactionIconEmoji: {
    fontSize: 20,
  },
  transactionLeft: {
    flex: 1,
    marginLeft: 4,
  },
  transactionCategory: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
    letterSpacing: 0.1,
  },
  transactionDescription: {
    fontSize: 13,
    color: '#757575',
    fontWeight: '500',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  transactionAmountIncome: {
    color: '#4CAF50', // Green sesuai logo
  },
  transactionAmountExpense: {
    color: '#F44336', // Red untuk expense
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#999',
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
    bottom: 20,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50', // Green sesuai logo
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    position: 'relative',
    overflow: 'visible',
  },
  fabInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50', // Green sesuai logo
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  fabRipple: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50', // Green sesuai logo
    opacity: 0.3,
    zIndex: 1,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '200',
    lineHeight: 36,
    zIndex: 3,
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    padding: 0,
  },
  searchClearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  searchClearText: {
    color: '#666',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
