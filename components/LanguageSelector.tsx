import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme, ScrollView } from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { Check } from 'lucide-react-native';

export default function LanguageSelector() {
  const { currentLanguage, setLanguage, availableLanguages, t, isRTL } = useLanguage();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const styles = createStyles(isDark, isRTL);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('selectLanguage')}</Text>
      <ScrollView style={styles.languageList}>
        {availableLanguages.map((language) => (
          <TouchableOpacity
            key={language.code}
            style={[
              styles.languageItem,
              currentLanguage === language.code && styles.languageItemSelected
            ]}
            onPress={() => setLanguage(language.code)}
          >
            <View style={styles.languageInfo}>
              <Text style={styles.flag}>{language.flag}</Text>
              <Text style={[
                styles.languageName,
                currentLanguage === language.code && styles.languageNameSelected
              ]}>
                {language.name}
              </Text>
            </View>
            {currentLanguage === language.code && (
              <Check size={20} color="#10B981" />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const createStyles = (isDark: boolean, isRTL: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 16,
    textAlign: isRTL ? 'right' : 'left',
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  languageList: {
    paddingHorizontal: 24,
  },
  languageItem: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageItemSelected: {
    borderColor: '#10B981',
    backgroundColor: isDark ? '#1E293B' : '#F0FDF4',
  },
  languageInfo: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    flex: 1,
  },
  flag: {
    fontSize: 24,
    marginRight: isRTL ? 0 : 12,
    marginLeft: isRTL ? 12 : 0,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#0F172A',
  },
  languageNameSelected: {
    color: '#10B981',
  },
});
