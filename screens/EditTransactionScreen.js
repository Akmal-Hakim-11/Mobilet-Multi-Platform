import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
  Modal,
  FlatList,
  Animated,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { updateTransaction } from '../store/slices/transactionsSlice';
import { initializeCategories } from '../store/slices/categoriesSlice';

const { width } = Dimensions.get('window');

// Kategori default
const DEFAULT_CATEGORIES = {
  expense: ['Makanan', 'Transportasi', 'Belanja', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Tagihan', 'Lainnya'],
  income: ['Gaji', 'Freelance', 'Investasi', 'Bonus', 'Hadiah', 'Lainnya'],
};

function formatDateIndo(dateObj) {
  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return formatter.format(dateObj);
}

function formatDateForStorage(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateFromStorage(dateString) {
  const parts = dateString.split('-');
  if (parts.length === 3) {
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  }
  return new Date();
}

function generateDateOptions(daysPast = 180, daysFuture = 30) {
  const arr = [];
  for (let i = daysPast; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    arr.push({ id: `p-${i}`, label: formatDateIndo(d), date: d });
  }
  for (let i = 1; i <= daysFuture; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    arr.push({ id: `f-${i}`, label: formatDateIndo(d), date: d });
  }
  return arr;
}

export default function EditTransactionScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.categories);
  const { transaction } = route.params || {};

  // Initialize state dengan data transaction yang akan diedit
  const [transactionType, setTransactionType] = useState(transaction?.type || 'expense');
  const [dateObj, setDateObj] = useState(transaction?.date ? parseDateFromStorage(transaction.date) : new Date());
  const [date, setDate] = useState(formatDateIndo(dateObj));
  const [category, setCategory] = useState(transaction?.category || '');
  const [amount, setAmount] = useState(transaction?.amount ? transaction.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '');
  const [description, setDescription] = useState(transaction?.title || '');
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [dateOptions] = useState(generateDateOptions());
  
  // Animation values
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const tabScale = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Initialize categories dari Redux
  useEffect(() => {
    if (!categories || !categories.initialized) {
      dispatch(initializeCategories());
    }
    
    // Animate form in
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [dispatch]);

  // Reset category saat transaction type berubah
  useEffect(() => {
    if (category && !getAvailableCategories().includes(category)) {
      setCategory('');
    }
    // Animate tab change
    Animated.sequence([
      Animated.timing(tabScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(tabScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [transactionType]);

  const getAvailableCategories = () => {
    if (categories && categories[transactionType] && categories[transactionType].length > 0) {
      return categories[transactionType];
    }
    return DEFAULT_CATEGORIES[transactionType] || [];
  };

  const handleSave = () => {
    if (!category.trim()) {
      Alert.alert('Kesalahan', 'Kategori tidak boleh kosong');
      return;
    }
    if (!amount.trim() || parseFloat(amount.replace(/\./g, '')) <= 0) {
      Alert.alert('Kesalahan', 'Jumlah tidak boleh kosong atau nol');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Kesalahan', 'Keterangan tidak boleh kosong');
      return;
    }

    if (!transaction?.id) {
      Alert.alert('Kesalahan', 'ID transaksi tidak ditemukan');
      return;
    }

    // Animate button press
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Format amount (remove dots, convert to number)
    const amountNum = parseFloat(amount.replace(/\./g, '').replace(',', '.'));

    const updatedTransaction = {
      id: transaction.id,
      title: description.trim(),
      amount: amountNum,
      type: transactionType === 'expense' ? 'expense' : 'income',
      date: formatDateForStorage(dateObj),
      category: category.trim(),
      icon: transactionType === 'expense' ? '💸' : '💰',
    };

    // Use Redux dispatch untuk update
    dispatch(updateTransaction(updatedTransaction));
    
    setTimeout(() => {
      navigation.navigate('Home');
    }, 200);
  };

  const formatAmount = (text) => {
    const cleaned = text.replace(/[^\d.]/g, '');
    const parts = cleaned.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return parts.join('.');
  };

  const handleAmountChange = (text) => {
    const formatted = formatAmount(text);
    setAmount(formatted);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
          activeOpacity={0.7}
        >
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Transaksi</Text>
        <View style={styles.headerButton} />
      </View>

      {/* Transaction Type Tabs */}
      <Animated.View 
        style={[
          styles.tabContainer,
          {
            transform: [{ scale: tabScale }],
          }
        ]}
      >
        <TouchableOpacity
          style={[styles.tab, transactionType === 'expense' && styles.tabActive]}
          onPress={() => setTransactionType('expense')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, transactionType === 'expense' && styles.tabTextActive]}>
            Pengeluaran
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, transactionType === 'income' && styles.tabActiveIncome]}
          onPress={() => setTransactionType('income')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, transactionType === 'income' && styles.tabTextActiveIncome]}>
            Pemasukan
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        style={[
          styles.scrollView,
          {
            opacity: fadeAnim,
            transform: [{
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            }],
          }
        ]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Date Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Tanggal</Text>
          <TouchableOpacity
            onPress={() => setDateModalVisible(true)}
            style={styles.input}
            activeOpacity={0.8}
          >
            <Text style={styles.inputText}>{date}</Text>
          </TouchableOpacity>
        </View>

        {/* Category Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Kategori</Text>
          <View style={styles.categoryInputContainer}>
            <TouchableOpacity
              onPress={() => setCategoryModalVisible(true)}
              style={[styles.input, styles.categoryInput]}
              activeOpacity={0.8}
            >
              <Text style={[styles.inputText, !category && styles.placeholder]}>
                {category || 'Pilih kategori'}
              </Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.editIcon}
              activeOpacity={0.7}
              onPress={() => {
                Alert.alert('Info', 'Fitur manajemen kategori akan segera hadir');
              }}
            >
              <Text style={styles.editIconText}>✏️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Amount Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Jumlah</Text>
          <View style={styles.amountInputContainer}>
            <TextInput
              style={[styles.input, styles.amountInput]}
              placeholder="0"
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              style={styles.calculatorIcon}
              activeOpacity={0.7}
              onPress={() => {
                Alert.alert('Info', 'Fitur kalkulator akan segera hadir');
              }}
            >
              <Text style={styles.calculatorIconText}>🔢</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Description Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Keterangan</Text>
          <TextInput
            style={[styles.input, styles.descriptionInput]}
            placeholder="Masukkan keterangan"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholderTextColor="#999"
          />
        </View>
      </Animated.ScrollView>

      {/* Save Button */}
      <View style={styles.buttonContainer}>
        <Animated.View
          style={{
            transform: [{ scale: buttonScale }],
          }}
        >
          <TouchableOpacity
            style={[styles.saveButton, transactionType === 'income' && styles.saveButtonIncome]}
            onPress={handleSave}
            activeOpacity={0.9}
          >
            <View style={styles.saveButtonInner}>
              <Text style={styles.saveButtonText}>PERBARUI</Text>
            </View>
            <View style={styles.saveButtonRipple} />
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Date Picker Modal */}
      <Modal
        visible={dateModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setDateModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Tanggal</Text>
            <FlatList
              data={dateOptions}
              keyExtractor={(item) => item.id}
              style={{ maxHeight: 320 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dateItem}
                  onPress={() => {
                    setDate(item.label);
                    setDateObj(item.date);
                    setDateModalVisible(false);
                  }}
                >
                  <Text style={styles.dateItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              onPress={() => setDateModalVisible(false)}
              style={styles.modalCloseBtn}
            >
              <Text style={styles.modalCloseText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Category Picker Modal */}
      <Modal
        visible={categoryModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Kategori</Text>
            <FlatList
              data={getAvailableCategories()}
              keyExtractor={(item, index) => `${item}-${index}`}
              style={{ maxHeight: 320 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryItem}
                  onPress={() => {
                    setCategory(item);
                    setCategoryModalVisible(false);
                  }}
                >
                  <Text style={styles.categoryItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              onPress={() => setCategoryModalVisible(false)}
              style={styles.modalCloseBtn}
            >
              <Text style={styles.modalCloseText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#0D47A1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIcon: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    padding: 6,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: '#0D47A1',
    shadowColor: '#0D47A1',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tabActiveIncome: {
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#757575',
    letterSpacing: 0.2,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabTextActiveIncome: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  fieldContainer: {
    marginBottom: 28,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  placeholder: {
    color: '#999',
  },
  categoryInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryInput: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginRight: 8,
  },
  dropdownIcon: {
    fontSize: 10,
    color: '#0D47A1',
  },
  editIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIconText: {
    fontSize: 20,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountInput: {
    flex: 1,
    marginRight: 8,
  },
  calculatorIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  calculatorIconText: {
    fontSize: 20,
  },
  descriptionInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#0D47A1',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#0D47A1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
    position: 'relative',
    overflow: 'visible',
  },
  saveButtonIncome: {
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
  },
  saveButtonInner: {
    width: '100%',
    alignItems: 'center',
    zIndex: 2,
  },
  saveButtonRipple: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backgroundColor: '#0D47A1',
    opacity: 0.2,
    zIndex: 1,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
    zIndex: 3,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontWeight: '800',
    fontSize: 20,
    marginBottom: 20,
    color: '#1A1A1A',
    letterSpacing: 0.3,
  },
  dateItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dateItemText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  categoryItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoryItemText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  modalCloseBtn: {
    paddingVertical: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#0D47A1',
    fontWeight: '600',
    fontSize: 16,
  },
});

