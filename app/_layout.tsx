import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { LogBox, StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import { initializeSampleData } from '@/api/db';
import '../global.css';

// Conditionally import gesture-handler (only if native module is available)
let GestureHandlerRootView: React.ComponentType<any> = View;

// Try to load gesture-handler, but don't fail if it's not available
try {
  // @ts-ignore - dynamic require
  const gestureHandler = require('react-native-gesture-handler');
  if (gestureHandler && gestureHandler.GestureHandlerRootView) {
    GestureHandlerRootView = gestureHandler.GestureHandlerRootView;
  }
} catch (error) {
  // Silently fallback to View - this allows the app to work without gesture-handler
  // The native module will be available after rebuilding the app
}

// Suppress SafeAreaView deprecation warning from expo-router
// This is a known issue in expo-router v6.0.17 and will be fixed in future versions
// Our code already uses react-native-safe-area-context correctly
LogBox.ignoreLogs([
  'SafeAreaView has been deprecated',
]);

const queryClient = new QueryClient();

// Modern 2025 Material Design 3 theme
const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2563EB',
    secondary: '#9333EA',
    tertiary: '#10B981',
    error: '#DC2626',
    surface: '#FFFFFF',
    surfaceVariant: '#F9FAFB',
    background: '#FFFFFF',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onSurface: '#111827',
    onBackground: '#111827',
  },
};

const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#3B82F6',
    secondary: '#A855F7',
    tertiary: '#34D399',
    error: '#EF4444',
    surface: '#1F2937',
    surfaceVariant: '#374151',
    background: '#111827',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onSurface: '#F9FAFB',
    onBackground: '#F9FAFB',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  useEffect(() => {
    initializeSampleData();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider theme={theme}>
        <SafeAreaProvider>
          <StatusBar
            barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
            backgroundColor={theme.colors.primary}
          />
          <QueryClientProvider client={queryClient}>
            <Stack
              screenOptions={{
                headerStyle: {
                  backgroundColor: theme.colors.primary,
                },
                headerTintColor: theme.colors.onPrimary,
                headerTitleStyle: {
                  fontWeight: 'bold',
                  fontSize: 18,
                },
                headerShadowVisible: true,
              }}
            />
          </QueryClientProvider>
        </SafeAreaProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

