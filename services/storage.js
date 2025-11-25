import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys untuk AsyncStorage
const STORAGE_KEYS = {
  BILLS: '@BudgetIn:bills',
  TRANSACTIONS: '@BudgetIn:transactions',
  CATEGORIES: '@BudgetIn:categories',
};

// ========== BILLS MANAGEMENT ==========

/**
 * Mengambil semua bills dari storage
 * @returns {Promise<Array>} Array of bills
 */
export async function getBills() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.BILLS);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error getting bills:', error);
    return [];
  }
}

/**
 * Menyimpan semua bills ke storage
 * @param {Array} bills - Array of bills
 * @returns {Promise<boolean>} Success status
 */
export async function saveBills(bills) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
    return true;
  } catch (error) {
    console.error('Error saving bills:', error);
    return false;
  }
}

/**
 * Menambahkan bill baru
 * @param {Object} bill - Bill object
 * @returns {Promise<boolean>} Success status
 */
export async function addBill(bill) {
  try {
    const bills = await getBills();
    bills.push(bill);
    return await saveBills(bills);
  } catch (error) {
    console.error('Error adding bill:', error);
    return false;
  }
}

/**
 * Mengupdate bill yang sudah ada
 * @param {string} billId - ID of bill to update
 * @param {Object} updatedBill - Updated bill object
 * @returns {Promise<boolean>} Success status
 */
export async function updateBill(billId, updatedBill) {
  try {
    const bills = await getBills();
    const index = bills.findIndex(b => b.id === billId);
    if (index !== -1) {
      bills[index] = updatedBill;
      return await saveBills(bills);
    }
    return false;
  } catch (error) {
    console.error('Error updating bill:', error);
    return false;
  }
}

/**
 * Menghapus bill
 * @param {string} billId - ID of bill to delete
 * @returns {Promise<boolean>} Success status
 */
export async function deleteBill(billId) {
  try {
    const bills = await getBills();
    const filtered = bills.filter(b => b.id !== billId);
    return await saveBills(filtered);
  } catch (error) {
    console.error('Error deleting bill:', error);
    return false;
  }
}

// ========== TRANSACTIONS MANAGEMENT ==========

/**
 * Mengambil semua transactions dari storage
 * @returns {Promise<Array>} Array of transactions
 */
export async function getTransactions() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error getting transactions:', error);
    return [];
  }
}

/**
 * Menyimpan semua transactions ke storage
 * @param {Array} transactions - Array of transactions
 * @returns {Promise<boolean>} Success status
 */
export async function saveTransactions(transactions) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error('Error saving transactions:', error);
    return false;
  }
}

/**
 * Menambahkan transaction baru
 * @param {Object} transaction - Transaction object
 * @returns {Promise<boolean>} Success status
 */
export async function addTransaction(transaction) {
  try {
    const transactions = await getTransactions();
    transactions.push(transaction);
    return await saveTransactions(transactions);
  } catch (error) {
    console.error('Error adding transaction:', error);
    return false;
  }
}

/**
 * Mengupdate transaction yang sudah ada
 * @param {string} transactionId - ID of transaction to update
 * @param {Object} updatedTransaction - Updated transaction object
 * @returns {Promise<boolean>} Success status
 */
export async function updateTransaction(transactionId, updatedTransaction) {
  try {
    const transactions = await getTransactions();
    const index = transactions.findIndex(t => t.id === transactionId);
    if (index !== -1) {
      transactions[index] = updatedTransaction;
      return await saveTransactions(transactions);
    }
    return false;
  } catch (error) {
    console.error('Error updating transaction:', error);
    return false;
  }
}

/**
 * Menghapus transaction
 * @param {string} transactionId - ID of transaction to delete
 * @returns {Promise<boolean>} Success status
 */
export async function deleteTransaction(transactionId) {
  try {
    const transactions = await getTransactions();
    const filtered = transactions.filter(t => t.id !== transactionId);
    return await saveTransactions(filtered);
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return false;
  }
}

// ========== CATEGORIES MANAGEMENT ==========

/**
 * Mengambil semua categories dari storage
 * @returns {Promise<Object>} Object dengan keys 'expense' dan 'income'
 */
export async function getCategories() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    console.error('Error getting categories:', error);
    return null;
  }
}

/**
 * Menyimpan categories ke storage
 * @param {Object} categories - Object dengan keys 'expense' dan 'income'
 * @returns {Promise<boolean>} Success status
 */
export async function saveCategories(categories) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return true;
  } catch (error) {
    console.error('Error saving categories:', error);
    return false;
  }
}

/**
 * Menambahkan kategori baru
 * @param {string} type - 'expense' or 'income'
 * @param {string} category - Nama kategori
 * @returns {Promise<boolean>} Success status
 */
export async function addCategory(type, category) {
  try {
    const categories = await getCategories() || { expense: [], income: [] };
    if (!categories[type]) {
      categories[type] = [];
    }
    if (!categories[type].includes(category)) {
      categories[type].push(category);
      return await saveCategories(categories);
    }
    return false; // Category already exists
  } catch (error) {
    console.error('Error adding category:', error);
    return false;
  }
}

/**
 * Menghapus kategori
 * @param {string} type - 'expense' or 'income'
 * @param {string} category - Nama kategori
 * @returns {Promise<boolean>} Success status
 */
export async function deleteCategory(type, category) {
  try {
    const categories = await getCategories();
    if (categories && categories[type]) {
      categories[type] = categories[type].filter(c => c !== category);
      return await saveCategories(categories);
    }
    return false;
  } catch (error) {
    console.error('Error deleting category:', error);
    return false;
  }
}

/**
 * Menghapus semua data dari storage (untuk reset)
 * @returns {Promise<boolean>} Success status
 */
export async function clearAllData() {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.BILLS,
      STORAGE_KEYS.TRANSACTIONS,
      STORAGE_KEYS.CATEGORIES,
    ]);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
}

