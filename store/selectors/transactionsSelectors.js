import { createSelector } from '@reduxjs/toolkit';

// Base selector untuk mendapatkan semua transactions
export const selectAllTransactions = (state) => state.transactions.items || [];

// Selector untuk filter transaksi berdasarkan query pencarian
export const selectFilteredTransactionsBySearch = createSelector(
  [selectAllTransactions, (state, searchQuery) => searchQuery],
  (transactions, searchQuery) => {
    if (!searchQuery || searchQuery.trim() === '') {
      return transactions;
    }

    const query = searchQuery.trim().toLowerCase();
    
    return transactions.filter((transaction) => {
      // Cari di title/description
      const titleMatch = transaction.title?.toLowerCase().includes(query);
      
      // Cari di category
      const categoryMatch = transaction.category?.toLowerCase().includes(query);
      
      // Cari di amount (convert ke string)
      const amountMatch = transaction.amount?.toString().includes(query);
      
      // Cari di date (format date untuk pencarian)
      let dateMatch = false;
      if (transaction.date) {
        try {
          const date = new Date(transaction.date);
          const dateStr = date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }).toLowerCase();
          dateMatch = dateStr.includes(query);
        } catch (e) {
          // Ignore date parsing errors
        }
      }
      
      // Cari di type
      const typeMatch = transaction.type?.toLowerCase().includes(query) ||
                       (query === 'pemasukan' && transaction.type === 'income') ||
                       (query === 'pengeluaran' && transaction.type === 'expense') ||
                       (query === 'income' && transaction.type === 'income') ||
                       (query === 'expense' && transaction.type === 'expense');
      
      return titleMatch || categoryMatch || amountMatch || dateMatch || typeMatch;
    });
  }
);

// Selector untuk filter transaksi berdasarkan period dan search
export const selectFilteredTransactionsByPeriodAndSearch = createSelector(
  [
    selectAllTransactions,
    (state, periodType) => periodType,
    (state, periodType, currentDate) => currentDate,
    (state, periodType, currentDate, searchQuery) => searchQuery,
  ],
  (transactions, periodType, currentDate, searchQuery) => {
    // Filter by period first
    let filtered = transactions;
    
    if (periodType && currentDate) {
      const now = new Date(currentDate);
      filtered = transactions.filter((t) => {
        const txDate = new Date(t.date);
        if (Number.isNaN(txDate.getTime())) return false;
        
        let include = false;
        
        switch (periodType) {
          case 'Harian':
            include =
              txDate.getDate() === now.getDate() &&
              txDate.getMonth() === now.getMonth() &&
              txDate.getFullYear() === now.getFullYear();
            break;
          case 'Mingguan':
            const diffDays = Math.floor((now - txDate) / (24 * 60 * 60 * 1000));
            include =
              diffDays >= 0 &&
              diffDays <= 7 &&
              txDate.getMonth() === now.getMonth() &&
              txDate.getFullYear() === now.getFullYear();
            break;
          case 'Bulanan':
            include =
              txDate.getMonth() === now.getMonth() &&
              txDate.getFullYear() === now.getFullYear();
            break;
          case 'Tahunan':
            include = txDate.getFullYear() === now.getFullYear();
            break;
          default:
            include = true;
        }
        
        return include;
      });
    }
    
    // Then filter by search query
    if (!searchQuery || searchQuery.trim() === '') {
      return filtered;
    }
    
    const query = searchQuery.trim().toLowerCase();
    
    return filtered.filter((transaction) => {
      const titleMatch = transaction.title?.toLowerCase().includes(query);
      const categoryMatch = transaction.category?.toLowerCase().includes(query);
      const amountMatch = transaction.amount?.toString().includes(query);
      
      let dateMatch = false;
      if (transaction.date) {
        try {
          const date = new Date(transaction.date);
          const dateStr = date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }).toLowerCase();
          dateMatch = dateStr.includes(query);
        } catch (e) {
          // Ignore date parsing errors
        }
      }
      
      const typeMatch =
        transaction.type?.toLowerCase().includes(query) ||
        (query === 'pemasukan' && transaction.type === 'income') ||
        (query === 'pengeluaran' && transaction.type === 'expense') ||
        (query === 'income' && transaction.type === 'income') ||
        (query === 'expense' && transaction.type === 'expense');
      
      return titleMatch || categoryMatch || amountMatch || dateMatch || typeMatch;
    });
  }
);

// Selector untuk mendapatkan transaksi yang sudah di-group by day dengan search
export const selectTransactionsGroupedByDayWithSearch = createSelector(
  [
    selectAllTransactions,
    (state, periodType) => periodType,
    (state, periodType, currentDate) => currentDate,
    (state, periodType, currentDate, searchQuery) => searchQuery,
  ],
  (transactions, periodType, currentDate, searchQuery) => {
    // Filter by period first
    let filtered = transactions;
    
    if (periodType && currentDate) {
      const now = new Date(currentDate);
      filtered = transactions.filter((t) => {
        const txDate = new Date(t.date);
        if (Number.isNaN(txDate.getTime())) return false;
        
        let include = false;
        
        switch (periodType) {
          case 'Harian':
            include =
              txDate.getDate() === now.getDate() &&
              txDate.getMonth() === now.getMonth() &&
              txDate.getFullYear() === now.getFullYear();
            break;
          case 'Mingguan':
            const diffDays = Math.floor((now - txDate) / (24 * 60 * 60 * 1000));
            include =
              diffDays >= 0 &&
              diffDays <= 7 &&
              txDate.getMonth() === now.getMonth() &&
              txDate.getFullYear() === now.getFullYear();
            break;
          case 'Bulanan':
            include =
              txDate.getMonth() === now.getMonth() &&
              txDate.getFullYear() === now.getFullYear();
            break;
          case 'Tahunan':
            include = txDate.getFullYear() === now.getFullYear();
            break;
          default:
            include = true;
        }
        
        return include;
      });
    }
    
    // Then filter by search query
    if (searchQuery && searchQuery.trim() !== '') {
      const query = searchQuery.trim().toLowerCase();
      
      filtered = filtered.filter((transaction) => {
        const titleMatch = transaction.title?.toLowerCase().includes(query);
        const categoryMatch = transaction.category?.toLowerCase().includes(query);
        const amountMatch = transaction.amount?.toString().includes(query);
        
        let dateMatch = false;
        if (transaction.date) {
          try {
            const date = new Date(transaction.date);
            const dateStr = date.toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            }).toLowerCase();
            dateMatch = dateStr.includes(query);
          } catch (e) {
            // Ignore date parsing errors
          }
        }
        
        const typeMatch =
          transaction.type?.toLowerCase().includes(query) ||
          (query === 'pemasukan' && transaction.type === 'income') ||
          (query === 'pengeluaran' && transaction.type === 'expense') ||
          (query === 'income' && transaction.type === 'income') ||
          (query === 'expense' && transaction.type === 'expense');
        
        return titleMatch || categoryMatch || amountMatch || dateMatch || typeMatch;
      });
    }
    
    // Group by day
    const grouped = {};
    for (const t of filtered) {
      const txDate = new Date(t.date);
      if (Number.isNaN(txDate.getTime())) continue;
      
      const dateKey = txDate.toISOString().split('T')[0];
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(t);
    }
    
    // Sort by date (newest first)
    const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b) - new Date(a));
    return sortedDates.map((date) => ({
      date,
      transactions: grouped[date],
    }));
  }
);

