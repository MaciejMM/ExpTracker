import { Stack } from 'expo-router';

export default function MonthsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2563EB',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ 
          title: 'Miesiące',
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="add-month" 
        options={{ 
          title: 'Dodaj miesiąc',
        }} 
      />
      <Stack.Screen 
        name="[id]/index" 
        options={{ 
          title: 'Wydatki',
        }} 
      />
      <Stack.Screen 
        name="[id]/add-expense" 
        options={{ 
          title: 'Dodaj wydatek',
        }} 
      />
      <Stack.Screen 
        name="[id]/edit-expense/[expenseId]" 
        options={{ 
          title: 'Edytuj wydatek',
        }} 
      />
    </Stack>
  );
}

