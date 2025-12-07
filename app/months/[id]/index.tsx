import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useExpenses, useUpdateExpense, useDeleteExpense, useCopyExpenses } from '@/hooks/useExpenses';
import { useMonth, useMonths } from '@/hooks/useMonths';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { BottomSheetComponent } from '@/components/ui/bottom-sheet';
import { SkeletonCard } from '@/components/ui/skeleton';
import { useState } from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const categoryIcons: Record<string, string> = {
  'Jedzenie': 'restaurant',
  'Transport': 'car',
  'Mieszkanie': 'home',
  'Rozrywka': 'game-controller',
  'Zdrowie': 'medical',
  'Edukacja': 'school',
  'Inne': 'ellipse',
};

export default function MonthDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: expenses = [], isLoading } = useExpenses(id);
  const { data: month } = useMonth(id);
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();
  
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);
  const [copyModalVisible, setCopyModalVisible] = useState(false);
  const [selectedExpenses, setSelectedExpenses] = useState<Set<string>>(new Set());

  const handleToggleCompleted = async (expenseId: string, currentValue: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateExpense.mutateAsync({
      id: expenseId,
      updates: { completed: !currentValue },
    });
  };

  const handleDeleteClick = (expenseId: string) => {
    setExpenseToDelete(expenseId);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (expenseToDelete) {
      await deleteExpense.mutateAsync({
        id: expenseToDelete,
        monthId: id,
      });
      setDeleteModalVisible(false);
      setExpenseToDelete(null);
    }
  };

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const completedAmount = expenses.filter(e => e.completed).reduce((sum, e) => sum + e.amount, 0);
  const pendingAmount = totalAmount - completedAmount;
  const completionPercentage = totalAmount > 0 ? (completedAmount / totalAmount) * 100 : 0;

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

  return (
    <LinearGradient
      colors={['#EFF6FF', '#FFFFFF', '#F9FAFB']}
      className="flex-1"
    >
      <ScrollView className="flex-1" contentContainerClassName="p-5">
        {/* Header Card with Stats */}
        {month && (
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Card variant="elevated" className="mb-6 overflow-hidden">
              <View className="mb-4">
                <Text className="text-2xl font-bold text-gray-900 mb-1">{month.name}</Text>
                <Text className="text-sm text-gray-500">
                  {expenses.length} {expenses.length === 1 ? 'wydatek' : expenses.length < 5 ? 'wydatki' : 'wydatków'}
                </Text>
              </View>

              {/* Progress Bar */}
              <View className="mb-4">
                <View className="flex-row justify-between mb-2">
                  <Text className="text-xs font-semibold text-gray-600">Postęp</Text>
                  <Text className="text-xs font-bold text-blue-600">{completionPercentage.toFixed(0)}%</Text>
                </View>
                <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ width: `${completionPercentage}%`, height: '100%' }}
                  />
                </View>
              </View>

              {/* Stats Grid */}
              <View className="flex-row gap-3">
                <View className="flex-1 bg-blue-50 rounded-xl p-3">
                  <Text className="text-xs font-medium text-gray-600 mb-1">Suma</Text>
                  <Text className="text-lg font-bold text-blue-600">
                    {totalAmount.toFixed(2)} zł
                  </Text>
                </View>
                <View className="flex-1 bg-green-50 rounded-xl p-3">
                  <Text className="text-xs font-medium text-gray-600 mb-1">Zrealizowano</Text>
                  <Text className="text-lg font-bold text-green-600">
                    {completedAmount.toFixed(2)} zł
                  </Text>
                </View>
                <View className="flex-1 bg-orange-50 rounded-xl p-3">
                  <Text className="text-xs font-medium text-gray-600 mb-1">Pozostało</Text>
                  <Text className="text-lg font-bold text-orange-600">
                    {pendingAmount.toFixed(2)} zł
                  </Text>
                </View>
              </View>
            </Card>
          </Animated.View>
        )}

        {/* Action Buttons */}
        <View className="gap-3 mb-6">
          <Button
            onPress={() => router.push(`/months/${id}/add-expense`)}
            className="w-full"
            icon={<Ionicons name="add-circle-outline" size={20} color="white" />}
          >
            Dodaj wydatek
          </Button>
          <Button
            onPress={() => setCopyModalVisible(true)}
            variant="outline"
            className="w-full"
            icon={<Ionicons name="copy-outline" size={20} color="#2563EB" />}
          >
            Kopiuj z poprzedniego miesiąca
          </Button>
        </View>

        {/* Expenses List */}
        {expenses.length === 0 ? (
          <Card variant="elevated" className="mt-4">
            <View className="items-center py-12">
              <Ionicons name="receipt-outline" size={64} color="#9CA3AF" />
              <Text className="text-center text-gray-500 text-base mt-4 font-medium">
                Brak wydatków
              </Text>
              <Text className="text-center text-gray-400 text-sm mt-2">
                Dodaj pierwszy wydatek, aby zacząć
              </Text>
            </View>
          </Card>
        ) : (
          <View className="gap-4">
            {expenses.map((expense, index) => {
              const iconName = categoryIcons[expense.category] || 'ellipse';
              return (
                <Card
                  key={expense.id}
                  variant="elevated"
                  delay={200 + index * 50}
                  className={cn(
                    'overflow-hidden',
                    expense.completed && 'opacity-75'
                  )}
                >
                    <View className="flex-row items-start">
                      {/* Category Icon */}
                      <View className={cn(
                        'w-12 h-12 rounded-xl items-center justify-center mr-4',
                        expense.completed ? 'bg-gray-200' : 'bg-blue-100'
                      )}>
                        <Ionicons
                          name={iconName as any}
                          size={24}
                          color={expense.completed ? '#6B7280' : '#2563EB'}
                        />
                      </View>

                      {/* Expense Info */}
                      <View className="flex-1">
                        <View className="flex-row items-center justify-between mb-1">
                          <Text className={cn(
                            'text-lg font-bold text-gray-900',
                            expense.completed && 'line-through'
                          )}>
                            {expense.name}
                          </Text>
                          {expense.completed && (
                            <View className="bg-green-100 px-2 py-1 rounded-full">
                              <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                            </View>
                          )}
                        </View>
                        <View className="flex-row items-center mb-2">
                          <Ionicons name="pricetag-outline" size={14} color="#6B7280" />
                          <Text className="text-sm text-gray-600 ml-1">{expense.category}</Text>
                          <View className="w-1 h-1 rounded-full bg-gray-400 mx-2" />
                          <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                          <Text className="text-sm text-gray-600 ml-1">
                            {format(new Date(expense.date), 'dd MMM', { locale: pl })}
                          </Text>
                        </View>
                        <Text className="text-2xl font-bold text-blue-600">
                          {expense.amount.toFixed(2)} zł
                        </Text>
                      </View>

                      {/* Actions */}
                      <View className="items-end gap-3 ml-3">
                        <Switch
                          value={expense.completed}
                          onValueChange={() => handleToggleCompleted(expense.id, expense.completed)}
                        />
                        <View className="flex-row gap-2">
                          <Pressable
                            onPress={() => {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                              router.push(`/months/${id}/edit-expense/${expense.id}`);
                            }}
                            className="w-10 h-10 rounded-lg bg-blue-50 items-center justify-center"
                          >
                            <Ionicons name="pencil" size={18} color="#2563EB" />
                          </Pressable>
                          <Pressable
                            onPress={() => {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                              handleDeleteClick(expense.id);
                            }}
                            className="w-10 h-10 rounded-lg bg-red-50 items-center justify-center"
                          >
                            <Ionicons name="trash-outline" size={18} color="#DC2626" />
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Delete Bottom Sheet */}
      {deleteModalVisible && (
        <BottomSheetComponent
          snapPoints={['40%']}
          onClose={() => {
            setDeleteModalVisible(false);
            setExpenseToDelete(null);
          }}
          title="Potwierdź usunięcie"
        >
        <View className="items-center mb-4">
          <View className="w-16 h-16 rounded-full bg-red-100 items-center justify-center mb-3">
            <Ionicons name="trash" size={32} color="#DC2626" />
          </View>
          <Text className="text-gray-700 text-center text-base">
            Czy na pewno chcesz usunąć ten wydatek?
          </Text>
        </View>
        <View className="flex-row gap-3">
          <Button
            onPress={handleConfirmDelete}
            variant="destructive"
            className="flex-1"
            loading={deleteExpense.isPending}
          >
            Usuń
          </Button>
          <Button
            onPress={() => {
              setDeleteModalVisible(false);
              setExpenseToDelete(null);
            }}
            variant="outline"
            className="flex-1"
          >
            Anuluj
          </Button>
        </View>
        </BottomSheetComponent>
      )}


      {copyModalVisible && (
        <CopyExpensesModal
          onClose={() => {
            setCopyModalVisible(false);
            setSelectedExpenses(new Set());
          }}
          currentMonthId={id}
        />
      )}
    </LinearGradient>
  );
}

function CopyExpensesModal({
  onClose,
  currentMonthId,
}: {
  onClose: () => void;
  currentMonthId: string;
}) {
  const { data: months = [] } = useMonths();
  const [selectedMonthId, setSelectedMonthId] = useState<string>('');
  const [selectedExpenses, setSelectedExpenses] = useState<Set<string>>(new Set());
  const { data: expenses = [] } = useExpenses(selectedMonthId || '');
  const copyExpenses = useCopyExpenses();

  const previousMonths = months
    .filter(m => m.id !== currentMonthId)
    .sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });

  const handleToggleSelect = (expenseId: string) => {
    const newSelected = new Set(selectedExpenses);
    if (newSelected.has(expenseId)) {
      newSelected.delete(expenseId);
    } else {
      newSelected.add(expenseId);
    }
    setSelectedExpenses(newSelected);
  };

  const handleCopy = async () => {
    if (selectedExpenses.size === 0) return;
    
    await copyExpenses.mutateAsync({
      expenseIds: Array.from(selectedExpenses),
      targetMonthId: currentMonthId,
    });
    
    onClose();
  };

  return (
    <BottomSheetComponent
      snapPoints={['80%', '90%']}
      onClose={onClose}
      title="Kopiuj wydatki z poprzedniego miesiąca"
    >
      <View>
        {previousMonths.length === 0 ? (
          <View className="items-center py-4">
            <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
            <Text className="text-gray-500 mt-3 text-center">Brak poprzednich miesięcy</Text>
          </View>
        ) : (
          <>
            <Text className="text-sm font-semibold text-gray-700 mb-3">Wybierz miesiąc:</Text>
            <View className="mb-4">
              {previousMonths.map((month) => (
                <Pressable
                  key={month.id}
                  onPress={() => {
                    setSelectedMonthId(month.id);
                    setSelectedExpenses(new Set());
                  }}
                  className={cn(
                    'py-3.5 px-4 border-2 rounded-xl mb-2',
                    selectedMonthId === month.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
                  )}
                >
                  <Text className={cn(
                    'text-base font-medium',
                    selectedMonthId === month.id ? 'text-blue-600' : 'text-gray-900'
                  )}>
                    {month.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            {selectedMonthId && expenses.length > 0 && (
              <>
                <Text className="text-sm font-semibold text-gray-700 mb-3">Wybierz wydatki do skopiowania:</Text>
                <ScrollView className="max-h-64 mb-4">
                  {expenses.map((expense) => (
                    <Pressable
                      key={expense.id}
                      onPress={() => handleToggleSelect(expense.id)}
                      className={cn(
                        'py-3 px-4 border-2 rounded-xl mb-2 flex-row items-center justify-between',
                        selectedExpenses.has(expense.id) ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
                      )}
                    >
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-gray-900">{expense.name}</Text>
                        <Text className="text-sm text-gray-600 mt-0.5">{expense.category}</Text>
                        <Text className="text-sm font-bold text-blue-600 mt-1">
                          {expense.amount.toFixed(2)} zł
                        </Text>
                      </View>
                      <View className={cn(
                        'w-6 h-6 rounded-full border-2 items-center justify-center ml-3',
                        selectedExpenses.has(expense.id) ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'
                      )}>
                        {selectedExpenses.has(expense.id) && (
                          <Ionicons name="checkmark" size={14} color="white" />
                        )}
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}

            <View className="flex-row gap-3 mt-4">
              <Button
                onPress={handleCopy}
                disabled={selectedExpenses.size === 0}
                loading={copyExpenses.isPending}
                className="flex-1"
                icon={<Ionicons name="copy" size={18} color="white" />}
              >
                Kopiuj ({selectedExpenses.size})
              </Button>
              <Button
                onPress={onClose}
                variant="outline"
                className="flex-1"
              >
                Anuluj
              </Button>
            </View>
          </>
        )}
      </View>
    </BottomSheetComponent>
  );
}
