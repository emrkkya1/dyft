import { Tabs } from 'expo-router';
import { CalendarDays, CircleUserRound } from 'lucide-react-native';

export default function TabLayout(): React.ReactNode {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#17201C',
        tabBarInactiveTintColor: '#68736C',
        tabBarLabelStyle: {
          fontFamily: 'Manrope_600SemiBold',
          fontSize: 11
        },
        tabBarStyle: {
          backgroundColor: '#FCFBF6',
          borderTopColor: '#D7DDD4',
          height: 76,
          paddingTop: 8
        }
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Chain', tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} strokeWidth={2.2} /> }} />
      <Tabs.Screen name="you" options={{ title: 'You', tabBarIcon: ({ color, size }) => <CircleUserRound color={color} size={size} strokeWidth={2.2} /> }} />
    </Tabs>
  );
}
