import { Modal as RNModal, View, Pressable, Text } from 'react-native';
import { cn } from '@/lib/utils';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ visible, onClose, title, children, className }: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 items-center justify-center"
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className={cn('bg-white rounded-lg p-6 w-11/12 max-w-md', className)}
        >
          {title && (
            <Text className="text-xl font-bold text-gray-900 mb-4">{title}</Text>
          )}
          {children}
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

