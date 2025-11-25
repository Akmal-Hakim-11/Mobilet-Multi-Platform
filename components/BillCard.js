import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const BillCard = ({ date, title, amount, bgColor, onPress, onDelete }) => {
  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete();
    }
  };

  // Format amount dengan titik sebagai pemisah ribuan (format Indonesia)
  const formatAmount = (amt) => {
    if (!amt) return amt;
    
    const amtStr = amt.toString();
    
    if (typeof amt === 'string' && amtStr.includes('.')) {
      const parts = amtStr.split('.');
      if (parts.length === 2 && parts[1].length === 3 && !parts[1].includes(',')) {
        return amtStr;
      }
      if (parts.length === 2 && parts[1].length <= 2) {
        const num = parseFloat(amtStr.replace('.', ','));
        if (!isNaN(num)) {
          return Math.round(num).toLocaleString('id-ID').replace(/,/g, '.');
        }
      }
    }
    if (amtStr.includes(',')) {
      const num = parseFloat(amtStr.replace(',', '.'));
      if (!isNaN(num)) {
        return Math.round(num).toLocaleString('id-ID').replace(/,/g, '.');
      }
    }
    const num = parseFloat(amtStr);
    if (!isNaN(num)) {
      return Math.round(num).toLocaleString('id-ID').replace(/,/g, '.');
    }
    return amtStr;
  };

  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: bgColor }]} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          activeOpacity={0.8}
        >
          <Text style={styles.deleteIcon}>×</Text>
        </TouchableOpacity>
      )}
      <View style={styles.topRow}>
        <Text style={styles.datePill} numberOfLines={1}>{date}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">{title}</Text>
        <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          Rp {formatAmount(amount)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 16,
    marginRight: 12,
    width: 160,
    minHeight: 145,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  deleteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  deleteIcon: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  datePill: {
    color: 'white',
    fontSize: 11,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'hidden',
    maxWidth: '75%',
  },
  content: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
    paddingRight: 30,
    marginTop: 12,
  },
  title: { 
    color: 'white', 
    fontSize: 16, 
    fontWeight: '800',
    marginBottom: 12,
    letterSpacing: 0.2,
    lineHeight: 20,
    width: '100%',
  },
  amount: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '800',
    letterSpacing: 0.2,
    width: '100%',
    lineHeight: 22,
  },
});

export default BillCard;
