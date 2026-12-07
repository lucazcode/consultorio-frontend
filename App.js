import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { PatientsProvider } from './src/context/PatientsContext';
import { QuestionnairesProvider } from './src/context/QuestionnairesContext';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PatientsProvider>
          <QuestionnairesProvider>
            <NavigationContainer>
              <StatusBar style="light" backgroundColor={COLORS.PRIMARY} />
              <AppNavigator />
            </NavigationContainer>
          </QuestionnairesProvider>
        </PatientsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
