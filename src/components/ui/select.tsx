import { Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { BottomSheetComponent } from './bottom-sheet';
import * as Haptics from 'expo-haptics';

interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  error?: string;
  className?: string;
}

export function Select({
  value,
  onValueChange,
  options,
  placeholder = 'Wybierz...',
  label,
  error,
  className,
}: SelectProps) {
  const [sheetVisible, setSheetVisible] = useState(false);
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      )}
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setSheetVisible(true);
        }}
        className={cn(
          'border-2 border-gray-200 rounded-xl px-4 py-3.5 bg-white flex-row items-center justify-between',
          error && 'border-red-500 bg-red-50',
          className
        )}
      >
        <Text className={cn('text-base', !selectedOption && 'text-gray-400')}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Text className="text-gray-400 text-lg">▼</Text>
      </Pressable>
      {error && (
        <Text className="text-red-500 text-sm mt-1.5 font-medium">{error}</Text>
      )}
      {sheetVisible && (
        <BottomSheetComponent
          snapPoints={['50%']}
          onClose={() => setSheetVisible(false)}
          title={label || 'Wybierz opcję'}
        >
          <View>
            {options.map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  onValueChange(option.value);
                  setSheetVisible(false);
                }}
                className={cn(
                  'py-4 px-4 border-b border-gray-100 rounded-lg mb-2',
                  value === option.value && 'bg-blue-50 border-blue-200'
                )}
              >
                <Text className={cn(
                  'text-base',
                  value === option.value ? 'text-blue-600 font-semibold' : 'text-gray-900'
                )}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </BottomSheetComponent>
      )}
    </View>
  );
}

