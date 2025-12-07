import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import { cn } from '@/lib/utils';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

interface ButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export function Button({
  children,
  onPress,
  variant = 'default',
  size = 'md',
  disabled = false,
  loading = false,
  className,
  icon,
}: ButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const baseStyles = 'rounded-xl items-center justify-center flex-row shadow-lg';
  const sizes = {
    sm: 'px-4 py-2.5',
    md: 'px-6 py-3.5',
    lg: 'px-8 py-4.5',
  };
  const textVariants = {
    default: 'text-white font-bold',
    secondary: 'text-white font-bold',
    outline: 'text-blue-600 font-semibold',
    ghost: 'text-blue-600 font-semibold',
    destructive: 'text-white font-bold',
  };
  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const handlePressIn = () => {
    if (!disabled && !loading) {
      scale.value = withSpring(0.96);
      opacity.value = withTiming(0.8, { duration: 100 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    if (!disabled && !loading) {
      scale.value = withSpring(1);
      opacity.value = withTiming(1, { duration: 100 });
    }
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onPress();
    }
  };

  const buttonContent = (
    <>
      {loading ? (
        <ActivityIndicator color={variant === 'default' || variant === 'destructive' || variant === 'secondary' ? 'white' : '#2563eb'} />
      ) : (
        <>
          {icon && <View className="mr-2">{icon}</View>}
          <Text className={cn(textVariants[variant], textSizes[size])}>
            {children}
          </Text>
        </>
      )}
    </>
  );

  if (variant === 'default') {
    return (
      <Animated.View style={[{ width: '100%' }, animatedStyle]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          className={cn(baseStyles, sizes[size], (disabled || loading) && 'opacity-50', className)}
        >
        <LinearGradient
          colors={['#2563EB', '#1D4ED8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            paddingHorizontal: size === 'sm' ? 16 : size === 'md' ? 24 : 32,
            paddingVertical: size === 'sm' ? 10 : size === 'md' ? 14 : 18,
            width: '100%',
          }}
        >
          {buttonContent}
        </LinearGradient>
      </Pressable>
      </Animated.View>
    );
  }

  if (variant === 'secondary') {
    return (
      <Animated.View style={[{ width: '100%' }, animatedStyle]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          className={cn(baseStyles, sizes[size], (disabled || loading) && 'opacity-50', className)}
        >
        <LinearGradient
          colors={['#9333EA', '#7E22CE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            paddingHorizontal: size === 'sm' ? 16 : size === 'md' ? 24 : 32,
            paddingVertical: size === 'sm' ? 10 : size === 'md' ? 14 : 18,
            width: '100%',
          }}
        >
          {buttonContent}
        </LinearGradient>
      </Pressable>
      </Animated.View>
    );
  }

  if (variant === 'destructive') {
    return (
      <Animated.View style={[{ width: '100%' }, animatedStyle]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          className={cn(baseStyles, sizes[size], (disabled || loading) && 'opacity-50', className)}
        >
        <LinearGradient
          colors={['#DC2626', '#B91C1C']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            paddingHorizontal: size === 'sm' ? 16 : size === 'md' ? 24 : 32,
            paddingVertical: size === 'sm' ? 10 : size === 'md' ? 14 : 18,
            width: '100%',
          }}
        >
          {buttonContent}
        </LinearGradient>
      </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        className={cn(
          baseStyles,
          variant === 'outline' ? 'border-2 border-blue-600 bg-white shadow-md' : 'bg-transparent',
          sizes[size],
          (disabled || loading) && 'opacity-50',
          className
        )}
      >
        {buttonContent}
      </Pressable>
    </Animated.View>
  );
}
