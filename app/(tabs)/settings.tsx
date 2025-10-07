import { useTheme } from '@/hooks/useTheme';
import { useChatStore } from '@/store/chat-store';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Bell,
    ChevronRight,
    Cpu,
    Info,
    MessageSquare,
    Moon,
    Palette,
    Shield,
    Sparkles,
    Sun,
    Trash2
} from 'lucide-react-native';
import React from 'react';
import {
    Dimensions,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const { colors, isDark, theme, setTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { clearMessages } = useChatStore();
  const windowWidth = Dimensions.get('window').width;

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTheme(newTheme);
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    rightElement,
    onPress,
    danger = false
  }: { 
    icon: React.ReactNode; 
    title: string; 
    subtitle?: string;
    rightElement?: React.ReactNode;
    onPress?: () => void;
    danger?: boolean;
  }) => (
    <TouchableOpacity 
      style={[styles.settingItem, { borderBottomColor: colors.border }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[
        styles.settingIcon,
        danger ? { backgroundColor: 'rgba(229, 57, 53, 0.1)' } : { backgroundColor: 'rgba(74, 111, 165, 0.1)' }
      ]}>
        {icon}
      </View>
      <View style={styles.settingContent}>
        <Text style={[
          styles.settingTitle, 
          { color: danger ? colors.accent : colors.text }
        ]}>
          {title}
        </Text>
        {subtitle && (
          <Text 
            style={[
              styles.settingSubtitle, 
              { 
                color: colors.subtext,
                maxWidth: windowWidth > 500 ? 400 : windowWidth - 120
              }
            ]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>
        )}
      </View>
      <View style={styles.settingAction}>
        {rightElement || <ChevronRight size={20} color={colors.subtext} />}
      </View>
    </TouchableOpacity>
  );

  const ThemeSelector = () => (
    <View style={[styles.themeSelector, { backgroundColor: colors.card }]}>
      <TouchableOpacity 
        style={[
          styles.themeOption, 
          theme === 'light' && { borderColor: colors.primary, backgroundColor: 'rgba(74, 111, 165, 0.1)' }
        ]}
        onPress={() => handleThemeChange('light')}
      >
        <Sun size={24} color={theme === 'light' ? colors.primary : colors.text} />
        <Text style={[
          styles.themeText, 
          { color: theme === 'light' ? colors.primary : colors.text }
        ]}>
          Light
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[
          styles.themeOption, 
          theme === 'dark' && { borderColor: colors.primary, backgroundColor: 'rgba(74, 111, 165, 0.1)' }
        ]}
        onPress={() => handleThemeChange('dark')}
      >
        <Moon size={24} color={theme === 'dark' ? colors.primary : colors.text} />
        <Text style={[
          styles.themeText, 
          { color: theme === 'dark' ? colors.primary : colors.text }
        ]}>
          Dark
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[
          styles.themeOption, 
          theme === 'system' && { borderColor: colors.primary, backgroundColor: 'rgba(74, 111, 165, 0.1)' }
        ]}
        onPress={() => handleThemeChange('system')}
      >
        <Palette size={24} color={theme === 'system' ? colors.primary : colors.text} />
        <Text style={[
          styles.themeText, 
          { color: theme === 'system' ? colors.primary : colors.text }
        ]}>
          System
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colors.background,
        paddingTop: insets.top,
        paddingBottom: insets.bottom
      }
    ]}>
      <View style={styles.header}>
        <LinearGradient
          colors={[colors.primary, isDark ? colors.background : '#6A8CBF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerGradient, { opacity: isDark ? 0.8 : 0.9 }]}
        />
        <Text style={[styles.headerTitle, { color: isDark ? colors.text : '#FFFFFF' }]}>Settings</Text>
      </View>
      
      <ScrollView style={styles.scrollView}>
        <View style={[
          styles.section, 
          { 
            backgroundColor: colors.card,
            maxWidth: windowWidth > 800 ? 700 : windowWidth - 32,
            alignSelf: 'center',
            width: '100%'
          }
        ]}>
          <SettingItem 
            icon={<Palette size={22} color={colors.primary} />}
            title="Appearance"
            subtitle="Choose your preferred theme"
          />
          
          <ThemeSelector />
          
          <SettingItem 
            icon={<Bell size={22} color={colors.primary} />}
            title="Notifications"
            subtitle="Manage notification preferences"
            rightElement={
              <Switch
                value={true}
                onValueChange={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          
          <SettingItem 
            icon={<Shield size={22} color={colors.primary} />}
            title="Privacy"
            subtitle="Manage your data and privacy settings"
          />
        </View>
        
        <View style={[
          styles.section, 
          { 
            backgroundColor: colors.card, 
            marginTop: 20,
            maxWidth: windowWidth > 800 ? 700 : windowWidth - 32,
            alignSelf: 'center',
            width: '100%'
          }
        ]}>
          <SettingItem 
            icon={<Cpu size={22} color={colors.primary} />}
            title="AI Model"
            subtitle="Powered by Gemini"
            rightElement={
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Text style={styles.badgeText}>Pro</Text>
              </View>
            }
          />
          
          <SettingItem 
            icon={<MessageSquare size={22} color={colors.primary} />}
            title="Chat History"
            subtitle="Manage your conversation history"
          />
          
          <SettingItem 
            icon={<Sparkles size={22} color={colors.primary} />}
            title="Features"
            subtitle="Explore new capabilities"
            rightElement={
              <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
                <Text style={styles.badgeText}>New</Text>
              </View>
            }
          />
        </View>
        
        <View style={[
          styles.section, 
          { 
            backgroundColor: colors.card, 
            marginTop: 20,
            maxWidth: windowWidth > 800 ? 700 : windowWidth - 32,
            alignSelf: 'center',
            width: '100%'
          }
        ]}>
          <SettingItem 
            icon={<Trash2 size={22} color="#E53935" />}
            title="Clear Chat History"
            subtitle="This will permanently delete all your conversations"
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              }
              clearMessages();
            }}
            danger
          />
        </View>
        
        <View style={[
          styles.section, 
          { 
            backgroundColor: colors.card, 
            marginTop: 20,
            maxWidth: windowWidth > 800 ? 700 : windowWidth - 32,
            alignSelf: 'center',
            width: '100%'
          }
        ]}>
          <SettingItem 
            icon={<Info size={22} color={colors.primary} />}
            title="About T-Chat"
            subtitle="Version 1.0.0"
          />
        </View>
        
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            T-Chat © 2023 • Powered by Techwing
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    position: 'relative',
  },
  headerGradient: {
    position: 'absolute',
    top: -100,
    left: 0,
    right: 0,
    height: 150,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    borderRadius: 16,
    marginHorizontal: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
    marginLeft: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  settingAction: {
    marginLeft: 8,
  },
  themeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  themeOption: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    width: '30%',
  },
  themeText: {
    marginTop: 8,
    fontWeight: '500',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
});