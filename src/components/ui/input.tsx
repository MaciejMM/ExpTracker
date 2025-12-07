import { TextInput, View, Text } from 'react-native';
import { cn } from '@/lib/utils';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useState } from 'react';

interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  className?: string;
  multiline?: boolean;
  numberOfLines?: number;
  icon?: React.ReactNode;
}

export function Input({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  keyboardType = 'default',
  className,
  multiline = false,
  numberOfLines = 1,
  icon,
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleFocus = () => {
    setIsFocused(true);
    scale.value = withSpring(1.01);
  };

  const handleBlur = () => {
    setIsFocused(false);
    scale.value = withSpring(1);
  };

  return (
    <View className="mb-5">
      {label && (
        <Text className="text-sm font-semibold text-gray-700 mb-2.5">{label}</Text>
      )}
      <Animated.View style={animatedStyle} className="relative">
        {icon && (
          <View className="absolute left-4 top-0 bottom-0 justify-center z-10">
            {icon}
          </View>
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
          className={cn(
            'border-2 rounded-xl px-4 py-3.5 bg-white text-gray-900',
            icon && 'pl-12',
            error ? 'border-red-500 bg-red-50' : isFocused ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200',
            multiline && 'min-h-[100px]',
            className
          )}
          placeholderTextColor="#9CA3AF"
          style={{
            fontFamily: 'System',
            fontSize: 16,
          }}
        />
      </Animated.View>
      {error && (
        <Text className="text-red-500 text-sm mt-1.5 font-medium">{error}</Text>
      )}
    </View>
  );
}

