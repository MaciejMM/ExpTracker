import React, { useMemo, useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useMonths } from '@/hooks/useMonths';
import { Card } from '@/components/ui/card';
import { CategorySummary, MonthSummary, Expense } from '@/types';
import { VictoryBar, VictoryChart, VictoryAxis, VictoryPie, VictoryTheme, VictoryContainer } from 'victory-native';
import { expensesApi, StoredExpense } from '@/api/db';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SkeletonCard } from '@/components/ui/skeleton';
import Animated, { FadeInDown } from 'react-native-reanimated';

const convertStoredExpense = (stored: StoredExpense): Expense => ({
  id: stored.id,
  name: stored.name,
  amount: stored.amount,
  category: stored.category,
  date: stored.date,
  completed: stored.completed,
  monthId: stored.monthId,
});

export default function SummaryScreen() {
  const { data: months = [] } = useMonths();
  
  // Get all expenses from all months using the API directly
  const [allExpenses, setAllExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllExpenses = async () => {
      setIsLoading(true);
      const stored = await expensesApi.getAll();
      const expenses = stored.map(convertStoredExpense);
      setAllExpenses(expenses);
      setIsLoading(false);
    };
    fetchAllExpenses();
  }, [months]);

  const summary = useMemo<MonthSummary>(() => {
    const totalExpenses = allExpenses.reduce((sum, e) => sum + e.amount, 0);
    const completedExpenses = allExpenses
      .filter(e => e.completed)
      .reduce((sum, e) => sum + e.amount, 0);
    const pendingExpenses = totalExpenses - completedExpenses;

    // Group by category
    const categoryMap = new Map<string, { total: number; completed: number; pending: number }>();
    
    allExpenses.forEach(expense => {
      const existing = categoryMap.get(expense.category) || { total: 0, completed: 0, pending: 0 };
      existing.total += expense.amount;
      if (expense.completed) {
        existing.completed += expense.amount;
      } else {
        existing.pending += expense.amount;
      }
      categoryMap.set(expense.category, existing);
    });

    const categorySummaries: CategorySummary[] = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      ...data,
    }));

    return {
      totalExpenses,
      completedExpenses,
      pendingExpenses,
      categorySummaries: categorySummaries.sort((a, b) => b.total - a.total),
    };
  }, [allExpenses]);

  if (isLoading) {
    return (
      <LinearGradient
        colors={['#EFF6FF', '#FFFFFF']}
        className="flex-1"
      >
        <ScrollView className="flex-1" contentContainerClassName="p-5">
          <View className="mb-6">
            <SkeletonCard />
          </View>
          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <SkeletonCard />
            </View>
            <View className="flex-1">
              <SkeletonCard />
            </View>
          </View>
          <SkeletonCard />
        </ScrollView>
      </LinearGradient>
    );
  }

  const chartData = summary.categorySummaries.map(cat => ({
    x: cat.category,
    y: cat.total,
  }));

  const pieData = summary.categorySummaries.map(cat => ({
    x: cat.category,
    y: cat.total,
  }));

  return (
    <LinearGradient
      colors={['#EFF6FF', '#FFFFFF', '#F9FAFB']}
      className="flex-1"
    >
      <ScrollView className="flex-1" contentContainerClassName="p-5">
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-6">
          <Text className="text-3xl font-bold text-gray-900 mb-2">Podsumowanie</Text>
          <Text className="text-gray-600 text-base">Przegląd wszystkich wydatków</Text>
        </Animated.View>

        {/* Summary Cards */}
        <Animated.View entering={FadeInDown.delay(200).springify()} className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <LinearGradient
              colors={['#DBEAFE', '#BFDBFE']}
              className="rounded-2xl p-4 shadow-lg"
            >
              <View className="flex-row items-center mb-2">
                <Ionicons name="wallet-outline" size={20} color="#2563EB" />
                <Text className="text-xs font-semibold text-gray-600 ml-2">Suma wydatków</Text>
              </View>
              <Text className="text-2xl font-bold text-blue-600">
                {summary.totalExpenses.toFixed(2)} zł
              </Text>
            </LinearGradient>
          </View>
          <View className="flex-1">
            <LinearGradient
              colors={['#D1FAE5', '#A7F3D0']}
              className="rounded-2xl p-4 shadow-lg"
            >
              <View className="flex-row items-center mb-2">
                <Ionicons name="checkmark-circle-outline" size={20} color="#10B981" />
                <Text className="text-xs font-semibold text-gray-600 ml-2">Zrealizowano</Text>
              </View>
              <Text className="text-2xl font-bold text-green-600">
                {summary.completedExpenses.toFixed(2)} zł
              </Text>
            </LinearGradient>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} className="flex-row gap-3 mb-6">
          <View className="flex-1">
            <LinearGradient
              colors={['#FED7AA', '#FDBA74']}
              className="rounded-2xl p-4 shadow-lg"
            >
              <View className="flex-row items-center mb-2">
                <Ionicons name="time-outline" size={20} color="#F59E0B" />
                <Text className="text-xs font-semibold text-gray-600 ml-2">Pozostało</Text>
              </View>
              <Text className="text-2xl font-bold text-orange-600">
                {summary.pendingExpenses.toFixed(2)} zł
              </Text>
            </LinearGradient>
          </View>
          <View className="flex-1">
            <LinearGradient
              colors={['#E9D5FF', '#DDD6FE']}
              className="rounded-2xl p-4 shadow-lg"
            >
              <View className="flex-row items-center mb-2">
                <Ionicons name="stats-chart-outline" size={20} color="#9333EA" />
                <Text className="text-xs font-semibold text-gray-600 ml-2">Procent</Text>
              </View>
              <Text className="text-2xl font-bold text-purple-600">
                {summary.totalExpenses > 0
                  ? ((summary.completedExpenses / summary.totalExpenses) * 100).toFixed(1)
                  : 0}%
              </Text>
            </LinearGradient>
          </View>
        </Animated.View>

        {/* Charts */}
        {chartData.length > 0 && (
          <>
            <Card>
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Wydatki według kategorii (wykres słupkowy)
              </Text>
              <View style={{ height: 300 }}>
                <VictoryChart
                  theme={VictoryTheme.material}
                  domainPadding={20}
                  height={300}
                  containerComponent={<VictoryContainer />}
                >
                  <VictoryAxis
                    tickFormat={(t) => t.length > 8 ? `${t.substring(0, 8)}...` : t}
                    style={{
                      tickLabels: { fontSize: 10, angle: -45, textAnchor: 'end' },
                    }}
                  />
                  <VictoryAxis
                    dependentAxis
                    tickFormat={(t) => `${t} zł`}
                    style={{
                      tickLabels: { fontSize: 10 },
                    }}
                  />
                  <VictoryBar
                    data={chartData}
                    style={{
                      data: { fill: '#2563EB' },
                    }}
                  />
                </VictoryChart>
              </View>
            </Card>

            <Card>
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Wydatki według kategorii (wykres kołowy)
              </Text>
              <View style={{ height: 300, alignItems: 'center' }}>
                <VictoryPie
                  data={pieData}
                  colorScale={[
                    '#2563EB',
                    '#10B981',
                    '#F59E0B',
                    '#EF4444',
                    '#8B5CF6',
                    '#EC4899',
                    '#06B6D4',
                  ]}
                  width={300}
                  height={300}
                  containerComponent={<VictoryContainer />}
                  labelRadius={({ innerRadius }: { innerRadius?: number }) => (innerRadius || 0) + 30}
                  style={{
                    labels: { fontSize: 12, fill: '#374151' },
                  }}
                />
              </View>
            </Card>
          </>
        )}

        {/* Category Table */}
        <Card>
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Podsumowanie według kategorii
          </Text>
          {summary.categorySummaries.length === 0 ? (
            <Text className="text-center text-gray-500 py-4">
              Brak wydatków do wyświetlenia
            </Text>
          ) : (
            <View>
              {summary.categorySummaries.map((cat, index) => (
                <View
                  key={cat.category}
                  className={`py-3 ${
                    index !== summary.categorySummaries.length - 1
                      ? 'border-b border-gray-200'
                      : ''
                  }`}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-base font-semibold text-gray-900">
                      {cat.category}
                    </Text>
                    <Text className="text-lg font-bold text-blue-600">
                      {cat.total.toFixed(2)} zł
                    </Text>
                  </View>
                  <View className="flex-row gap-4">
                    <View className="flex-1">
                      <Text className="text-xs text-gray-500">Zrealizowano</Text>
                      <Text className="text-sm font-medium text-green-600">
                        {cat.completed.toFixed(2)} zł
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs text-gray-500">Pozostało</Text>
                      <Text className="text-sm font-medium text-orange-600">
                        {cat.pending.toFixed(2)} zł
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs text-gray-500">Procent</Text>
                      <Text className="text-sm font-medium text-gray-700">
                        {cat.total > 0
                          ? ((cat.completed / cat.total) * 100).toFixed(1)
                          : 0}%
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>
      </ScrollView>
    </LinearGradient>
  );
}

