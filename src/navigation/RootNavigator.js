import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useAuth } from '../contexts/AuthContext';
import { 
  HomeScreen, 
  LoginScreen, 
  RegisterScreen, 
  ChatbotScreen, 
  MeusCurriculosScreen,
  DashboardScreen,
  AboutScreen,
  SettingsScreen,
  JobSearchScreen,
  InterviewPrepScreen,
  CareerAnalysisScreen,
  CurriculumAnalysisScreen
} from '../screens';
import { DrawerMenu } from '../components/DrawerMenu';
import { LoadingComponent } from '../components';

const AuthStack = createStackNavigator();
const AppDrawer = createDrawerNavigator();
const AppStack = createStackNavigator();

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const DrawerNavigator = () => (
  <AppDrawer.Navigator
    drawerContent={(props) => <DrawerMenu {...props} closeDrawer={props.navigation.closeDrawer} />}
    screenOptions={{
      headerShown: false,
      drawerType: 'front',
      drawerStyle: {
        width: 280,
      },
    }}
  >
    <AppDrawer.Screen name="HomeTab" component={AppNavigator} />
  </AppDrawer.Navigator>
);

const AppNavigator = () => (
  <AppStack.Navigator screenOptions={{ headerShown: false }}>
    <AppStack.Screen name="Home" component={HomeScreen} />
    <AppStack.Screen name="Chatbot" component={ChatbotScreen} />
    <AppStack.Screen name="MeusCurriculos" component={MeusCurriculosScreen} />
    <AppStack.Screen name="Dashboard" component={DashboardScreen} />
    <AppStack.Screen name="About" component={AboutScreen} />
    <AppStack.Screen name="Settings" component={SettingsScreen} />
    <AppStack.Screen name="JobSearch" component={JobSearchScreen} />
    <AppStack.Screen name="InterviewPrep" component={InterviewPrepScreen} />
    <AppStack.Screen name="CareerAnalysis" component={CareerAnalysisScreen} />
    <AppStack.Screen name="CurriculumAnalysis" component={CurriculumAnalysisScreen} />
  </AppStack.Navigator>
);

const RootStack = createStackNavigator();

export const RootNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingComponent message="Verificando autenticação..." />;
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <RootStack.Screen name="App" component={DrawerNavigator} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};