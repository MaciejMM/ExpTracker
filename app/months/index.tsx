import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useMonths } from '@/hooks/useMonths';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SkeletonCard } from '@/components/ui/skeleton';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

export default function MonthsScreen() {
  const router = useRouter();
  const { data: months = [], isLoading, error } = useMonths();
  const insets = useSafeAreaInsets();

  const handleAddMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const now = new Date();
    const monthNames = [
      'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
      'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
    ];
    const monthName = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
    
    router.push({
      pathname: '/months/add-month',
      params: { name: monthName, year: now.getFullYear(), month: now.getMonth() + 1 },
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20 }]}
        >
          <View style={styles.header}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </View>
        </ScrollView>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Błąd: {String(error)}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 180 }]}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
        {/* Header Section */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.header}>
          <Text style={styles.title}>Miesiące</Text>
          <Text style={styles.subtitle}>Zarządzaj swoimi wydatkami</Text>
        </Animated.View>

        {/* Months List */}
        {months.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyContent}>
              <Ionicons name="calendar-outline" size={64} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>Brak miesięcy</Text>
              <Text style={styles.emptySubtitle}>Dodaj pierwszy miesiąc, aby zacząć</Text>
            </View>
          </View>
        ) : (
          <View style={styles.monthsList}>
            {months
              .sort((a, b) => {
                if (a.year !== b.year) return b.year - a.year;
                return b.month - a.month;
              })
              .map((month, index) => (
                <Animated.View
                  key={month.id}
                  entering={FadeInDown.delay(200 + index * 100).springify()}
                >
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      router.push(`/months/${month.id}`);
                    }}
                    style={({ pressed }) => [
                      styles.monthCard,
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                  <View style={styles.monthContent}>
                    <View style={styles.monthInfo}>
                      <View style={styles.monthHeader}>
                        <View style={styles.monthDot} />
                        <Text style={styles.monthName}>{month.name}</Text>
                      </View>
                      <View style={styles.monthMeta}>
                        <Ionicons name="calendar-outline" size={14} color="#6B7280" />
                        <Text style={styles.monthDate}>
                          Utworzono: {format(new Date(month.createdAt), 'dd MMM yyyy', { locale: pl })}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.chevron}>
                      <Ionicons name="chevron-forward" size={24} color="#9CA3AF" />
                    </View>
                  </View>
                </Pressable>
                </Animated.View>
              ))}
          </View>
        )}
      </ScrollView>

      {/* Fixed Action Buttons at Bottom */}
      <View style={[styles.fixedButtonContainer, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={handleAddMonth}
          style={({ pressed }) => [
            styles.button,
            { opacity: pressed ? 0.8 : 1, marginBottom: 16 },
          ]}
        >
          <LinearGradient
            colors={['#2563EB', '#1D4ED8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Ionicons name="add-circle-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Dodaj nowy miesiąc</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push('/summary');
          }}
          style={({ pressed }) => [
            styles.button,
            { opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <LinearGradient
            colors={['#9333EA', '#7E22CE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Ionicons name="stats-chart-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Podsumowanie</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    color: '#6B7280',
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 16,
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: '100%',
  },
  buttonGradient: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
  },
  emptySubtitle: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 14,
    marginTop: 8,
  },
  monthsList: {
    // No gap needed, handled by marginBottom
  },
  monthCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  monthContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthInfo: {
    flex: 1,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563EB',
    marginRight: 12,
  },
  monthName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  monthMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthDate: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  chevron: {
    marginLeft: 16,
  },
});
