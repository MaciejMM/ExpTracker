import { View, ViewProps, StyleSheet } from 'react-native';
import { cn } from '@/lib/utils';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
  animated?: boolean;
  delay?: number;
}

export function Card({ children, className, variant = 'default', animated = true, delay = 0, ...props }: CardProps) {
  const variants = {
    default: 'bg-white rounded-3xl shadow-soft border border-gray-100/50',
    elevated: 'bg-white rounded-3xl shadow-lg border-0',
    outlined: 'bg-white rounded-3xl shadow-sm border-2 border-gray-200',
    glass: 'bg-white/80 rounded-3xl shadow-soft border border-white/20',
  };

  const AnimatedView = animated ? Animated.View : View;
  const animationProps = animated ? { entering: FadeInDown.delay(delay).springify() } : {};

  if (variant === 'glass') {
    return (
      <AnimatedView
        {...animationProps}
        {...props}
      >
        <BlurView intensity={80} tint="light" style={styles.blurContainer}>
          <View className={cn(variants[variant], 'p-5', className)}>
            {children}
          </View>
        </BlurView>
      </AnimatedView>
    );
  }

  return (
    <AnimatedView
      className={cn(variants[variant], 'p-5', className)}
      {...animationProps}
      {...props}
    >
      {children}
    </AnimatedView>
  );
}

const styles = StyleSheet.create({
  blurContainer: {
    borderRadius: 24,
    overflow: 'hidden',
  },
});

