import React, { useCallback, useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { cn } from '@/lib/utils';

interface BottomSheetProps {
  children: React.ReactNode;
  snapPoints?: string[];
  onClose: () => void;
  title?: string;
  enablePanDownToClose?: boolean;
  className?: string;
}

export function BottomSheetComponent({
  children,
  snapPoints = ['50%', '90%'],
  onClose,
  title,
  enablePanDownToClose = true,
  className,
}: BottomSheetProps) {
  const bottomSheetRef = useRef<BottomSheet>(null);

  useEffect(() => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.snapToIndex(0);
    }
  }, []);

  const handleClose = useCallback(() => {
    bottomSheetRef.current?.close();
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
        pressBehavior="close"
      />
    ),
    []
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      onClose={handleClose}
      enablePanDownToClose={enablePanDownToClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.background}
      handleIndicatorStyle={styles.indicator}
      animateOnMount
    >
      <BottomSheetView style={styles.contentContainer}>
        {title && (
          <View className="flex-row items-center justify-between mb-4 pb-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">{title}</Text>
            <Pressable
              onPress={handleClose}
              className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
            >
              <Ionicons name="close" size={20} color="#6B7280" />
            </Pressable>
          </View>
        )}
        <View className={cn('flex-1', className)}>{children}</View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  background: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  indicator: {
    backgroundColor: '#D1D5DB',
    width: 40,
    height: 4,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
});

