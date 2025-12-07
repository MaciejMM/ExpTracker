import { View, Text, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateExpense } from '@/hooks/useExpenses';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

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

export default function AddExpenseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const createExpense = useCreateExpense();
  
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      name: '',
      amount: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = async (data: ExpenseFormData) => {
    await createExpense.mutateAsync({
      name: data.name,
      amount: parseFloat(data.amount),
      category: data.category,
      date: new Date(data.date).toISOString(),
      completed: false,
      monthId: id,
    });
    
    router.back();
  };

  return (
    <LinearGradient
      colors={['#EFF6FF', '#FFFFFF', '#F9FAFB']}
      className="flex-1"
    >
      <ScrollView className="flex-1" contentContainerClassName="p-5">
        <View className="mb-6">
          <Text className="text-3xl font-bold text-gray-900 mb-2">Dodaj wydatek</Text>
          <Text className="text-gray-600 text-base">Wypełnij formularz, aby dodać nowy wydatek</Text>
        </View>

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
              icon={<Ionicons name="receipt-outline" size={20} color="#6B7280" />}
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
              icon={<Ionicons name="cash-outline" size={20} color="#6B7280" />}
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

        <View className="mt-6 gap-3">
          <Button
            onPress={handleSubmit(onSubmit)}
            loading={createExpense.isPending}
            icon={<Ionicons name="checkmark-circle-outline" size={20} color="white" />}
          >
            Zapisz wydatek
          </Button>
          <Button
            onPress={() => router.back()}
            variant="outline"
            icon={<Ionicons name="close-circle-outline" size={20} color="#2563EB" />}
          >
            Anuluj
          </Button>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

