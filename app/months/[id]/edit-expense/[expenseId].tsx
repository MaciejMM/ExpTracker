import React from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useExpense, useUpdateExpense } from '@/hooks/useExpenses';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { LinearGradient } from 'expo-linear-gradient';
import { SkeletonCard } from '@/components/ui/skeleton';
import Animated, { FadeInDown } from 'react-native-reanimated';

const expenseSchema = z.object({
  name: z.string().min(1, 'Nazwa jest wymagana'),
  amount: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  }, 'Kwota musi być większa od 0'),
  category: z.string().min(1, 'Kategoria jest wymagana'),
  date: z.string().min(1, 'Data jest wymagana'),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

const categories = [
  { label: 'Jedzenie', value: 'Jedzenie' },
  { label: 'Transport', value: 'Transport' },
  { label: 'Mieszkanie', value: 'Mieszkanie' },
  { label: 'Rozrywka', value: 'Rozrywka' },
  { label: 'Zdrowie', value: 'Zdrowie' },
  { label: 'Edukacja', value: 'Edukacja' },
  { label: 'Inne', value: 'Inne' },
];

export default function EditExpenseScreen() {
  const router = useRouter();
  const { id, expenseId } = useLocalSearchParams<{ id: string; expenseId: string }>();
  const { data: expense, isLoading } = useExpense(expenseId);
  const updateExpense = useUpdateExpense();
  
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
  });

  // Reset form when expense data loads
  React.useEffect(() => {
    if (expense) {
      reset({
        name: expense.name,
        amount: expense.amount.toString(),
        category: expense.category,
        date: new Date(expense.date).toISOString().split('T')[0],
      });
    }
  }, [expense, reset]);

  const onSubmit = async (data: ExpenseFormData) => {
    await updateExpense.mutateAsync({
      id: expenseId,
      updates: {
        name: data.name,
        amount: parseFloat(data.amount),
        category: data.category,
        date: new Date(data.date).toISOString(),
      },
    });
    
    router.back();
  };

  if (isLoading) {
    return (
      <LinearGradient
        colors={['#EFF6FF', '#FFFFFF']}
        className="flex-1"
      >
        <ScrollView className="flex-1" contentContainerClassName="p-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </ScrollView>
      </LinearGradient>
    );
  }

  if (!expense) {
    return (
      <LinearGradient
        colors={['#EFF6FF', '#FFFFFF']}
        className="flex-1 items-center justify-center"
      >
        <Text className="text-gray-600">Wydatek nie znaleziony</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#EFF6FF', '#FFFFFF', '#F9FAFB']}
      className="flex-1"
    >
      <ScrollView className="flex-1" contentContainerClassName="p-5">
        <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-6">
          <Text className="text-3xl font-bold text-gray-900 mb-2">Edytuj wydatek</Text>
          <Text className="text-gray-600 text-base">Zaktualizuj informacje o wydatku</Text>
        </Animated.View>
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Nazwa wydatku"
            value={value}
            onChangeText={onChange}
            placeholder="np. Zakupy spożywcze"
            error={errors.name?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="amount"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Kwota"
            value={value}
            onChangeText={onChange}
            placeholder="0.00"
            keyboardType="numeric"
            error={errors.amount?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="category"
        render={({ field: { onChange, value } }) => (
          <Select
            label="Kategoria"
            value={value}
            onValueChange={onChange}
            options={categories}
            placeholder="Wybierz kategorię"
            error={errors.category?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="date"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Data"
            value={value}
            onChangeText={onChange}
            placeholder="YYYY-MM-DD"
            error={errors.date?.message}
          />
        )}
      />

      <View className="mt-4 gap-3">
        <Button
          onPress={handleSubmit(onSubmit)}
          loading={updateExpense.isPending}
        >
          Zapisz zmiany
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

