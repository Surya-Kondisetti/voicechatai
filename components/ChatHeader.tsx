import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Moon, MoreVertical, Search, Settings, Sun, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface ChatHeaderProps {
  onClearChat: () => void;
}

export const ChatHeader = ({ onClearChat }: ChatHeaderProps) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);
  const windowWidth = Dimensions.get('window').width;
  const menuAnimation = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (showMenu) {
      Animated.spring(menuAnimation, {
        toValue: 1,
        useNativeDriver: true,
        friction: 7,
        tension: 40
      }).start();
    } else {
      Animated.timing(menuAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [showMenu]);

  const handleClearChat = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    onClearChat();
    setShowMenu(false);
  };

  const menuTranslateY = menuAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 0],
  });

  const menuOpacity = menuAnimation;

  return (
    <View style={styles.headerWrapper}>
      <LinearGradient
        colors={[colors.primary, isDark ? colors.background : '#6A8CBF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.headerGradient, { opacity: isDark ? 0.8 : 0.9 }]}
      />
      
      <View style={[
        styles.container, 
        { 
          maxWidth: windowWidth > 800 ? 800 : windowWidth,
          alignSelf: 'center',
          width: '100%'
        }
      ]}>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: isDark ? colors.text : '#FFFFFF' }]}>T-Chat</Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.subtext : 'rgba(255,255,255,0.8)' }]}>
            powered by Techwing
          </Text>
        </View>
        
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton}>
            <Search size={22} color={isDark ? colors.text : '#FFFFFF'} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={() => {
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              setShowMenu(!showMenu);
            }}
          >
            <MoreVertical size={24} color={isDark ? colors.text : '#FFFFFF'} />
          </TouchableOpacity>
          
          {showMenu && (
            <Animated.View 
              style={[
                styles.menu, 
                { 
                  backgroundColor: colors.card, 
                  borderColor: colors.border,
                  opacity: menuOpacity,
                  transform: [{ translateY: menuTranslateY }]
                }
              ]}
            >
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={toggleTheme}
              >
                {isDark ? (
                  <Sun size={18} color={colors.text} />
                ) : (
                  <Moon size={18} color={colors.text} />
                )}
                <Text style={[styles.menuItemText, { color: colors.text }]}>
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setShowMenu(false);
                }}
              >
                <Settings size={18} color={colors.text} />
                <Text style={[styles.menuItemText, { color: colors.text }]}>
                  Settings
                </Text>
              </TouchableOpacity>
              
              <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
              
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={handleClearChat}
              >
                <Trash2 size={18} color={colors.accent} />
                <Text style={[styles.menuItemText, { color: colors.accent }]}>
                  Clear chat
                </Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    position: 'relative',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  titleContainer: {
    flexDirection: 'column',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  actionButton: {
    padding: 8,
    marginRight: 8,
  },
  menuButton: {
    padding: 8,
  },
  menu: {
    position: 'absolute',
    top: 48,
    right: 0,
    width: 180,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 10,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  menuItemText: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '500',
  },
  menuDivider: {
    height: 1,
    width: '100%',
  },
});