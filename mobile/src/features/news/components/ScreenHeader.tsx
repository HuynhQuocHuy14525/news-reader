import type { ReactNode } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, XStack, YStack } from 'tamagui'

import { useResponsive } from '@/hooks/use-responsive'

import { BackButton } from './BackButton'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  /** Hiện nút quay lại bên trái tiêu đề (màn hình mở chồng lên, không phải tab) */
  showBack?: boolean
  /** Nút hoặc phần tử đặt bên phải tiêu đề */
  right?: ReactNode
  /** Phần đặt dưới tiêu đề, ví dụ ô tìm kiếm */
  children?: ReactNode
}

/** Tiêu đề lớn đầu màn hình, tự chừa khoảng tai thỏ / thanh trạng thái */
export function ScreenHeader({ title, subtitle, showBack, right, children }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets()
  // Điện thoại xoay ngang chỉ cao khoảng 400: thu nhỏ tiêu đề, bỏ dòng phụ để chừa chỗ cho nội dung
  const { height } = useResponsive()
  const compact = height < 500
  return (
    <YStack
      px="4"
      pb={compact ? '2' : '3'}
      gap={compact ? '2' : '3'}
      bg="background"
      style={{ paddingTop: insets.top + (compact ? 6 : 12), paddingLeft: insets.left + 16 }}
    >
      <XStack items="center" justify="space-between" gap="3">
        {showBack && <BackButton />}
        <YStack flex={1}>
          {subtitle && !compact && (
            <Text fontSize="xs" color="color-10" textTransform="uppercase">
              {subtitle}
            </Text>
          )}
          <Text fontSize={compact ? 'xl' : '3xl'} fontWeight="800">
            {title}
          </Text>
        </YStack>
        {right}
      </XStack>
      {children}
    </YStack>
  )
}
