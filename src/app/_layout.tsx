import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { TaskBoardProvider } from '@/hooks/use-task-board';
import { useNotificationNavigation } from '@/utils/notifications';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  useNotificationNavigation();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <TaskBoardProvider>
          <AnimatedSplashOverlay />
          <Stack
            screenOptions={{
              contentStyle: { backgroundColor: 'transparent' },
              headerShadowVisible: false,
            }}>
            <Stack.Screen name="index" options={{ title: 'Task Manager' }} />
            <Stack.Screen name="task/[id]" options={{ title: 'Task Details' }} />
            <Stack.Screen name="explore" options={{ title: 'Explore' }} />
          </Stack>
        </TaskBoardProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
