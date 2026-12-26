import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants';

export const BottomNavigation = ({ navigation, currentRoute = 'Home' }) => {
  const navItems = [
    { 
      key: 'Home', 
      icon: '🏠', 
      label: 'Início',
      route: 'Home'
    },
    { 
      key: 'Dashboard', 
      icon: '📊', 
      label: 'Dashboard',
      route: 'Dashboard'
    },
    { 
      key: 'AIConfig', 
      icon: '🤖', 
      label: 'IA Config',
      route: 'AIConfigScreen'
    },
    { 
      key: 'Settings', 
      icon: '⚙️', 
      label: 'Config',
      route: 'SettingsScreen'
    }
  ];

  const handleNavigation = (route) => {
    if (route !== currentRoute) {
      navigation.navigate(route);
    }
  };

  return (
    <View style={styles.bottomNavigation}>
      {navItems.map((item) => (
        <TouchableOpacity 
          key={item.key}
          style={[
            styles.navItem,
            currentRoute === item.key && styles.activeNavItem
          ]}
          onPress={() => handleNavigation(item.route)}
        >
          <Text style={[
            styles.navIcon,
            currentRoute === item.key && styles.activeNavIcon
          ]}>
            {item.icon}
          </Text>
          <Text style={[
            styles.navLabel,
            currentRoute === item.key && styles.activeNavLabel
          ]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavigation: {
    position: 'absolute',
    bottom: -30,
    left: 8,
    right: 8,
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderRadius: 50,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: Colors.lightGray + '50',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  activeNavItem: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 20,
    paddingHorizontal: 8,
  },
  navIcon: {
    fontSize: 22,
    marginBottom: 0,
  },
  activeNavIcon: {
    fontSize: 24,
  },
  navLabel: {
    fontSize: 11,
    color: Colors.lightText,
    fontWeight: '600',
    textAlign: 'center',
  },
  activeNavLabel: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
});