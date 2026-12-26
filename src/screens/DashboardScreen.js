import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  View,
  Text,
  TouchableOpacity,
  StyleSheet
} from 'react-native';
import { Dashboard } from '../components/Dashboard';
import { BottomNavigation } from '../components/BottomNavigation';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

export const DashboardScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      
      <View style={globalStyles.header}>
        <TouchableOpacity
          style={globalStyles.backButton}
          onPress={() => navigation.openDrawer()}
        >
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
          <View style={styles.hamburgerLine} />
        </TouchableOpacity>
        <Text style={globalStyles.headerTitle}>Dashboard</Text>
      </View>

      <View style={styles.containerWithFixedNav}>
        <Dashboard navigation={navigation} />
        <BottomNavigation navigation={navigation} currentRoute="Dashboard" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  containerWithFixedNav: {
    flex: 1,
  },
  hamburgerLine: {
    width: 20,
    height: 3,
    backgroundColor: Colors.white,
    marginBottom: 3,
    borderRadius: 2,
  },
});