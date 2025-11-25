import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { useDispatch } from 'react-redux';
import { addBill, updateBill } from '../store/slices/billsSlice';

const { width } = Dimensions.get('window');

const COLORS = [
  '#1565C0',
  '#00C853',
  '#0D47A1',
  '#00E676',
  '#1976D2',
  '#1B5E20',
  '#0277BD',
  '#2E7D32',
];

function formatDateIndo(dateObj) {
  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
  return formatter.format(dateObj);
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

export default function FormScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { bill, onSave } = route.params || {};
  const isEdit = !!bill;

  const [title, setTitle] = useState(bill?.title || '');
  const [amount, setAmount] = useState(bill?.amount || '');
  const [date, setDate] = useState(bill?.date || '');
  const [selectedColor, setSelectedColor] = useState(bill?.bgColor || COLORS[0]);

  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [dateOptions] = useState(generateDateOptions());

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Kesalahan', 'Judul tidak boleh kosong');
      return;
    }
    if (!amount.trim()) {
      Alert.alert('Kesalahan', 'Jumlah tidak boleh kosong');
      return;
    }
    if (!date.trim()) {
      Alert.alert('Kesalahan', 'Tanggal tidak boleh kosong');
      return;
    }

    const billData = {
      id: bill?.id || Date.now().toString(),
      title: title.trim(),
      amount: amount.trim(),
      date: date.trim(),
      bgColor: selectedColor,
    };

    // Use Redux dispatch
    if (isEdit) {
      dispatch(updateBill(billData));
    } else {
      dispatch(addBill(billData));
    }

    navigation.navigate('Home', {
      savedBill: billData,
      isEdit,
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Hapus Tagihan',
      'Apakah Anda yakin ingin menghapus tagihan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            if (bill?.id) {
              navigation.navigate('Home', {
                deletedBillId: bill.id,
              });
            }
          },
        },
      ]
    );
  };

  const pickToday = () => {
    setDate(formatDateIndo(new Date()));
  };

  const pickYesterday = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    setDate(formatDateIndo(d));
  };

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
          <Text style={styles.title}>{isEdit ? 'Edit Tagihan' : 'Tambah Tagihan Baru'}</Text>
          <Text style={styles.subtitle}>
            {isEdit ? 'Ubah informasi tagihan' : 'Isi informasi tagihan baru'}
          </Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Judul</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Netflix, Spotify, dll"
              value={title}
              onChangeText={setTitle}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Jumlah (Rp)</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 9.99"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.label}>Tanggal</Text>
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity onPress={pickToday} style={styles.quickBtn}>
                  <Text style={styles.quickBtnText}>Hari ini</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={pickYesterday} style={[styles.quickBtn, { marginLeft: 8 }]}>
                  <Text style={styles.quickBtnText}>Kemarin</Text>
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity onPress={() => setDateModalVisible(true)} activeOpacity={0.8}>
              <TextInput
                style={[styles.input, { color: date ? '#2D2D40' : '#999' }]}
                placeholder="Contoh: 22 Juni 2022"
                value={date}
                editable={false}
                placeholderTextColor="#999"
                pointerEvents="none"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Warna</Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color, margin: 6 },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                  activeOpacity={0.8}
                >
                  {selectedColor === color && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>
              {isEdit ? 'Perbarui Tagihan' : 'Tambah Tagihan'}
            </Text>
          </TouchableOpacity>

          {isEdit && (
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDelete}
              activeOpacity={0.8}
            >
              <Text style={styles.deleteButtonText}>Hapus Tagihan</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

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
                    setDateModalVisible(false);
                  }}
                >
                  <Text style={styles.dateItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => setDateModalVisible(false)} style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseText}>Tutup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F4F8',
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
    fontWeight: '600',
  },
  headerSection: {
    marginBottom: 32,
  },
  title: {
    fontSize: width < 375 ? 28 : 32,
    fontWeight: 'bold',
    color: '#2D2D40',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D40',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F4F4F8',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D2D40',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  quickBtn: {
    backgroundColor: '#E6EEF9',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  quickBtnText: {
    color: '#1565C0',
    fontWeight: '700',
    fontSize: 12,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#2D2D40',
    transform: [{ scale: 1.1 }],
  },
  checkmark: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonContainer: {
    marginTop: 8,
  },
  button: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButton: {
    backgroundColor: '#1565C0',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#FFE6E6',
    marginTop: 12,
  },
  deleteButtonText: {
    color: '#E60000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 12,
    color: '#2D2D40',
  },
  dateItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  dateItemText: {
    fontSize: 14,
    color: '#2D2D40',
    fontWeight: '600',
  },
  modalCloseBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 8,
    alignSelf: 'flex-end',
    backgroundColor: '#E6EEF9',
    borderRadius: 10,
  },
  modalCloseText: {
    color: '#1565C0',
    fontWeight: '800',
  },
});

