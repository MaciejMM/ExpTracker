import { View, Text, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCreateMonth } from '@/hooks/useMonths';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';

export default function AddMonthScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const createMonth = useCreateMonth();
  
  const [name, setName] = useState(params.name as string || '');
  const [year, setYear] = useState(params.year ? parseInt(params.year as string) : new Date().getFullYear());
  const [month, setMonth] = useState(params.month ? parseInt(params.month as string) : new Date().getMonth() + 1);

  const handleSave = async () => {
    if (!name.trim()) return;
    
    await createMonth.mutateAsync({
      name,
      year,
      month,
    });
    
    router.back();
  };

  return (
    <LinearGradient
      colors={['#EFF6FF', '#FFFFFF', '#F9FAFB']}
      className="flex-1"
    >
      <ScrollView className="flex-1" contentContainerClassName="p-5">
        <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-6">
          <Text className="text-3xl font-bold text-gray-900 mb-2">Dodaj miesiąc</Text>
          <Text className="text-gray-600 text-base">Utwórz nowy miesiąc do zarządzania wydatkami</Text>
        </Animated.View>
        <Input
          label="Nazwa miesiąca"
          value={name}
          onChangeText={setName}
          placeholder="np. Styczeń 2025"
        />
      <Input
        label="Rok"
        value={year.toString()}
        onChangeText={(text) => setYear(parseInt(text) || year)}
        keyboardType="numeric"
      />
      <Input
        label="Miesiąc (1-12)"
        value={month.toString()}
        onChangeText={(text) => {
          const m = parseInt(text) || 1;
          setMonth(Math.max(1, Math.min(12, m)));
        }}
        keyboardType="numeric"
      />
      <View className="mt-6 gap-3">
        <Button
          onPress={handleSave}
          loading={createMonth.isPending}
          disabled={!name.trim()}
        >
          Zapisz
        </Button>
        <Button
          onPress={() => router.back()}
          variant="outline"
        >
          Anuluj
        </Button>
      </View>
      </ScrollView>
    </LinearGradient>
  );
}

