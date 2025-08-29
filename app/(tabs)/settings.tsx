import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, useColorScheme, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { User, Bell, Shield, Database, Download, LogOut, ChevronRight, Moon, Sun, Globe, Smartphone, Languages } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Logo from '@/components/Logo';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { t, currentLanguage, setLanguage, availableLanguages, isRTL } = useLanguage();

  const styles = createStyles(isDark, insets, isRTL);

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement,
    showChevron = true 
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    showChevron?: boolean;
  }) => (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          {icon}
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingRight}>
        {rightElement}
        {showChevron && onPress && (
          <ChevronRight size={20} color={isDark ? '#64748B' : '#94A3B8'} />
        )}
      </View>
    </TouchableOpacity>
  );

  const getCurrentLanguageName = () => {
    const currentLang = availableLanguages.find(lang => lang.code === currentLanguage);
    return currentLang ? `${currentLang.flag} ${currentLang.name}` : 'English';
  };

  const handleLanguageSelect = async (languageCode: string) => {
    await setLanguage(languageCode);
    setShowLanguageSelector(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of FruitsForYou Industrial?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            // Handle logout logic here
            Alert.alert('Signed Out', 'You have been successfully signed out.');
          },
        },
      ]
    );
  };

  const handleDataExport = () => {
    Alert.alert(
      'Export Data',
      'Export all traceability data and analytics to CSV format?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            Alert.alert('Export Started', 'Your data export will be ready shortly.');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Logo size="small" variant="full" isDark={isDark} />
          <Text style={styles.subtitle}>{t('configureIndustrialPlatform')}</Text>
        </View>

        {/* User Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.profileCard}>
            <View style={styles.profileInfo}>
              <View style={styles.avatar}>
                <User size={32} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.profileName}>Industrial Operator</Text>
                <Text style={styles.profileEmail}>operator@fruitsforyou.com</Text>
                <Text style={styles.profileRole}>Quality Control Manager</Text>
              </View>
            </View>
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Application</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<Bell size={20} color="#3B82F6" />}
              title="Push Notifications"
              subtitle="Receive alerts for quality issues and updates"
              rightElement={
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: isDark ? '#374151' : '#D1D5DB', true: '#10B981' }}
                  thumbColor={notifications ? '#FFFFFF' : '#F3F4F6'}
                />
              }
              showChevron={false}
            />
            
            <SettingItem
              icon={<Database size={20} color="#8B5CF6" />}
              title="Offline Mode"
              subtitle="Cache data for offline access"
              rightElement={
                <Switch
                  value={offlineMode}
                  onValueChange={setOfflineMode}
                  trackColor={{ false: isDark ? '#374151' : '#D1D5DB', true: '#10B981' }}
                  thumbColor={offlineMode ? '#FFFFFF' : '#F3F4F6'}
                />
              }
              showChevron={false}
            />
            
            <SettingItem
              icon={<Globe size={20} color="#F59E0B" />}
              title="Auto Sync"
              subtitle="Automatically sync data when connected"
              rightElement={
                <Switch
                  value={autoSync}
                  onValueChange={setAutoSync}
                  trackColor={{ false: isDark ? '#374151' : '#D1D5DB', true: '#10B981' }}
                  thumbColor={autoSync ? '#FFFFFF' : '#F3F4F6'}
                />
              }
              showChevron={false}
            />
          </View>
        </View>

        {/* System Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<Languages size={20} color="#8B5CF6" />}
              title={t('language')}
              subtitle={getCurrentLanguageName()}
              onPress={() => setShowLanguageSelector(!showLanguageSelector)}
            />
            
            {showLanguageSelector && (
              <View style={styles.languageSelector}>
                {availableLanguages.map((language) => (
                  <TouchableOpacity
                    key={language.code}
                    style={[
                      styles.languageOption,
                      currentLanguage === language.code && styles.languageOptionSelected
                    ]}
                    onPress={() => handleLanguageSelect(language.code)}
                  >
                    <Text style={styles.languageFlag}>{language.flag}</Text>
                    <Text style={[
                      styles.languageName,
                      currentLanguage === language.code && styles.languageNameSelected
                    ]}>
                      {language.name}
                    </Text>
                    {currentLanguage === language.code && (
                      <View style={styles.selectedIndicator} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
            
            <SettingItem
              icon={isDark ? <Moon size={20} color="#6366F1" /> : <Sun size={20} color="#F59E0B" />}
              title="Appearance"
              subtitle={`Currently using ${isDark ? 'dark' : 'light'} theme`}
              onPress={() => Alert.alert('Theme', 'Theme switching will be available in the next update.')}
            />
            
            <SettingItem
              icon={<Smartphone size={20} color="#10B981" />}
              title="Scanner Settings"
              subtitle="Configure QR code scanner preferences"
              onPress={() => Alert.alert('Scanner', 'Scanner configuration will be available in the next update.')}
            />
            
            <SettingItem
              icon={<Shield size={20} color="#EF4444" />}
              title="Security & Privacy"
              subtitle="Manage data protection settings"
              onPress={() => Alert.alert('Security', 'Security settings will be available in the next update.')}
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<Download size={20} color="#3B82F6" />}
              title="Export Data"
              subtitle="Download all traceability records"
              onPress={handleDataExport}
            />
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <View style={styles.settingsGroup}>
            <SettingItem
              icon={<LogOut size={20} color="#EF4444" />}
              title="Sign Out"
              subtitle="Sign out of your account"
              onPress={handleLogout}
              showChevron={false}
            />
          </View>
        </View>

        {/* App Info */}
        <View style={styles.footer}>
          <Text style={styles.appVersion}>FruitsForYou Industrial v2.1.0</Text>
          <Text style={styles.buildInfo}>Build 2024.12.15 • Enterprise Edition</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean, insets: any, isRTL: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: insets.top + 20,
    paddingBottom: 32,
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#E2E8F0',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '500',
    marginTop: 4,
  },
  section: {
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 12,
    paddingHorizontal: 24,
    letterSpacing: -0.3,
  },
  profileCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    backgroundColor: '#10B981',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    marginBottom: 2,
    fontWeight: '500',
  },
  profileRole: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingsGroup: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    marginHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#F1F5F9',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    backgroundColor: isDark ? '#334155' : '#F8FAFC',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  settingSubtitle: {
    fontSize: 12,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '500',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    alignItems: 'center',
  },
  appVersion: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '600',
    marginBottom: 4,
  },
  buildInfo: {
    fontSize: 12,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
  },
  // Language Selector Styles
  languageSelector: {
    backgroundColor: isDark ? '#334155' : '#F8FAFC',
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  languageOption: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#475569' : '#E2E8F0',
  },
  languageOptionSelected: {
    backgroundColor: isDark ? '#1E293B' : '#F0FDF4',
  },
  languageFlag: {
    fontSize: 24,
    marginRight: isRTL ? 0 : 12,
    marginLeft: isRTL ? 12 : 0,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#0F172A',
    flex: 1,
    textAlign: isRTL ? 'right' : 'left',
  },
  languageNameSelected: {
    color: '#10B981',
  },
  selectedIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
});