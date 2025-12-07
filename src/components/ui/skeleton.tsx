import { View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { cn } from '@/lib/utils';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  className?: string;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, className }: SkeletonProps) {
  return (
    <SkeletonPlaceholder
      backgroundColor="#E5E7EB"
      highlightColor="#F3F4F6"
      speed={1200}
    >
      <View
        style={{
          width,
          height,
          borderRadius,
        }}
        className={className}
      />
    </SkeletonPlaceholder>
  );
}

export function SkeletonCard() {
  return (
    <SkeletonPlaceholder
      backgroundColor="#E5E7EB"
      highlightColor="#F3F4F6"
      speed={1200}
    >
      <View className="bg-white rounded-2xl p-5 mb-4">
        <View style={{ width: '60%', height: 20, borderRadius: 8, marginBottom: 12 }} />
        <View style={{ width: '100%', height: 16, borderRadius: 8, marginBottom: 8 }} />
        <View style={{ width: '80%', height: 16, borderRadius: 8 }} />
      </View>
    </SkeletonPlaceholder>
  );
}



