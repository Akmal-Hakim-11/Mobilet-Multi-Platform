// Simple transactions service: fetch from API if available, fallback to local mock
// Expected API shape: [{ id, title, amount, type: 'income'|'expense', date: 'YYYY-MM-DD', icon? }]

import { getTransactions as getStoredTransactions } from './storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || '';

export async function fetchTransactionsFromApi() {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL not configured');
  }
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function fmt(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return fmt(d);
}

function dateInMonth(dayOffsetFromEnd = 0) {
  const d = new Date();
  d.setDate(d.getDate() - dayOffsetFromEnd);
  return fmt(d);
}

function dateInYear(monthIndex, day) {
  const d = new Date();
  d.setMonth(monthIndex, day);
  return fmt(d);
}

export function getMockTransactions() {
  // Generate mock relative to today so grouping realtime
  return [
    // Week (<= 7 hari terakhir)
    { id: 'w1', title: 'UI Aplikasi', amount: 1200, type: 'income', date: daysAgo(1), icon: '💻' },
    { id: 'w2', title: 'Belanja', amount: 300, type: 'expense', date: daysAgo(2), icon: '🛒' },
    { id: 'w3', title: 'Desain Visual', amount: 700, type: 'income', date: daysAgo(3), icon: '🎨' },
    { id: 'w4', title: 'Bahan Makanan', amount: 150, type: 'expense', date: daysAgo(5), icon: '🛍️' },
    { id: 'w5', title: 'Freelance', amount: 500, type: 'income', date: daysAgo(6), icon: '💼' },

    // Month (bulan berjalan)
    { id: 'm1', title: 'Pengembangan Web', amount: 5500, type: 'income', date: dateInMonth(8), icon: '💻' },
    { id: 'm2', title: 'Sewa', amount: 1200, type: 'expense', date: dateInMonth(10), icon: '🏠' },
    { id: 'm3', title: 'Desain Brand', amount: 3200, type: 'income', date: dateInMonth(12), icon: '🎨' },
    { id: 'm4', title: 'Utilitas', amount: 450, type: 'expense', date: dateInMonth(14), icon: '⚡' },
    { id: 'm5', title: 'Konsultasi', amount: 2800, type: 'income', date: dateInMonth(16), icon: '💼' },
    { id: 'm6', title: 'Restoran', amount: 320, type: 'expense', date: dateInMonth(18), icon: '🍽️' },
    { id: 'm7', title: 'Aplikasi Mobile', amount: 4100, type: 'income', date: dateInMonth(20), icon: '📱' },

    // Year (bulan lain di tahun ini)
    { id: 'y1', title: 'Kontrak Tahunan', amount: 45000, type: 'income', date: dateInYear(0, 15), icon: '💼' },
    { id: 'y2', title: 'Pembayaran Pajak', amount: 8500, type: 'expense', date: dateInYear(1, 10), icon: '📄' },
    { id: 'y3', title: 'Return Investasi', amount: 12300, type: 'income', date: dateInYear(2, 5), icon: '📈' },
    { id: 'y4', title: 'Asuransi Mobil', amount: 2400, type: 'expense', date: dateInYear(3, 1), icon: '🚗' },
    { id: 'y5', title: 'Bonus', amount: 15000, type: 'income', date: dateInYear(4, 28), icon: '🎁' },
    { id: 'y6', title: 'Renovasi Rumah', amount: 25000, type: 'expense', date: dateInYear(5, 20), icon: '🏡' },
    { id: 'y7', title: 'Dividen Saham', amount: 6800, type: 'income', date: dateInYear(6, 15), icon: '💰' },
    { id: 'y8', title: 'Medis', amount: 1200, type: 'expense', date: dateInYear(7, 10), icon: '🏥' },
  ];
}

export async function getTransactions() {
  try {
    // Coba ambil dari API terlebih dahulu
    const apiData = await fetchTransactionsFromApi();
    
    // Gabungkan dengan data dari storage (jika ada)
    const storedTransactions = await getStoredTransactions();
    
    // Gabungkan data, dengan prioritas API data (jika ada duplikasi ID)
    const combined = [...storedTransactions];
    apiData.forEach(apiTx => {
      const existingIndex = combined.findIndex(t => t.id === apiTx.id);
      if (existingIndex !== -1) {
        combined[existingIndex] = apiTx; // Overwrite dengan data API
      } else {
        combined.push(apiTx);
      }
    });
    
    return combined.length > 0 ? combined : getMockTransactions();
  } catch (e) {
    // Jika API gagal, coba ambil dari storage
    const storedTransactions = await getStoredTransactions();
    if (storedTransactions.length > 0) {
      return storedTransactions;
    }
    // Fallback ke mock data
    return getMockTransactions();
  }
}

// Utilities
export function rupiahSigned(amount, type) {
  const prefix = type === 'expense' ? '-': '+';
  const formatted = Math.round(Math.abs(amount))
    .toLocaleString('id-ID')
    .replace(/,/g, '.');
  return `Rp ${prefix}${formatted}`;
}

export function getPeriod(dateStr) {
  // Expect dateStr in YYYY-MM-DD; fallback to string includes
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Minggu';
  // Reference date realtime (today)
  const now = new Date();
  const msPerDay = 24 * 60 * 60 * 1000;
  const diffDays = Math.floor((now - d) / msPerDay);
  if (diffDays >= 0 && diffDays <= 7 && now.getMonth() === d.getMonth() && now.getFullYear() === d.getFullYear()) {
    return 'Minggu';
  }
  const sameYear = d.getFullYear() === now.getFullYear();
  if (!sameYear) return 'Tahun';
  const sameMonth = d.getMonth() === now.getMonth();
  if (sameMonth) return 'Bulan';
  return 'Tahun';
}

export function groupTransactionsByPeriod(transactions) {
  const result = { Minggu: [], Bulan: [], Tahun: [] };
  for (const t of transactions) {
    const period = getPeriod(t.date);
    result[period].push(t);
  }
  return result;
}

export function sumEarnings(transactions) {
  let income = 0; let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount; else expense += t.amount;
  }
  return { income, expense, total: income - expense };
}

// Group transactions by day
export function groupTransactionsByDay(transactions) {
  const grouped = {};
  for (const t of transactions) {
    const dateKey = t.date; // YYYY-MM-DD
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(t);
  }
  return grouped;
}

// Filter transactions by period type
export function filterTransactionsByPeriod(transactions, periodType, currentDate = new Date()) {
  const filtered = [];
  const now = currentDate;
  
  for (const t of transactions) {
    const txDate = new Date(t.date);
    if (Number.isNaN(txDate.getTime())) continue;
    
    let include = false;
    
    switch (periodType) {
      case 'Harian':
        // Same day
        include = txDate.getDate() === now.getDate() &&
                  txDate.getMonth() === now.getMonth() &&
                  txDate.getFullYear() === now.getFullYear();
        break;
      case 'Mingguan':
        // Same week (last 7 days)
        const diffDays = Math.floor((now - txDate) / (24 * 60 * 60 * 1000));
        include = diffDays >= 0 && diffDays <= 7 &&
                  txDate.getMonth() === now.getMonth() &&
                  txDate.getFullYear() === now.getFullYear();
        break;
      case 'Bulanan':
        // Same month
        include = txDate.getMonth() === now.getMonth() &&
                  txDate.getFullYear() === now.getFullYear();
        break;
      case 'Tahunan':
        // Same year
        include = txDate.getFullYear() === now.getFullYear();
        break;
    }
    
    if (include) {
      filtered.push(t);
    }
  }
  
  return filtered;
}

// Format date untuk display
export function formatDateDisplay(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dayName = dayNames[d.getDay()];
  
  return {
    day,
    month,
    year,
    dayName,
    formatted: `${day}.${String(month).padStart(2, '0')}.${year}`,
  };
}
