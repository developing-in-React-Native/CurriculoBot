import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { globalStyles } from '../styles/globalStyles';
import { Colors } from '../constants';

export const LoadingComponent = ({ message = 'Carregando...' }) => (
  <View style={globalStyles.loadingContainer}>
    <ActivityIndicator size="large" color={Colors.primary} />
    <Text style={{ marginTop: 10, textAlign: 'center' }}>{message}</Text>
  </View>
);