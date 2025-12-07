import { Switch as RNSwitch } from 'react-native';
import { View, Text } from 'react-native';
import { cn } from '@/lib/utils';

interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  className?: string;
}

export function Switch({ value, onValueChange, label, className }: SwitchProps) {
  return (
    <View className={cn('flex-row items-center', className)}>
      {label && (
        <Text className="text-base text-gray-700 mr-3">{label}</Text>
      )}
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
        thumbColor={value ? '#FFFFFF' : '#F3F4F6'}
      />
    </View>
  );
}

