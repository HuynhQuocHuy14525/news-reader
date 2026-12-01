import type { ReactNode } from 'react'
import { Text, XStack, YStack } from 'tamagui'

interface MenuRowProps {
  icon: string
  label: string
  /** Chữ nhỏ bên phải, ví dụ số bài hoặc cài đặt đang chọn */
  value?: string
  onPress: () => void
  /** Màu chữ của nhãn, ví dụ 'red' cho Đăng xuất */
  color?: 'red'
}

/** Một dòng trong menu: icon, nhãn, giá trị bên phải và mũi tên › */
export function MenuRow({ icon, label, value, onPress, color }: MenuRowProps) {
  return (
    <XStack
      items="center"
      gap="3"
      px="4"
      py="3.5"
      bg="background press:background-press"
      onPress={onPress}
      role="button"
      aria-label={value ? `${label}, ${value}` : label}
    >
      <Text fontSize="lg" w="7" text="center">
        {icon}
      </Text>
      <Text flex={1} fontWeight="500" color={color}>
        {label}
      </Text>
      {value ? (
        <Text fontSize="sm" color="color-10">
          {value}
        </Text>
      ) : null}
      {!color && (
        <Text fontSize="lg" color="color-10">
          ›
        </Text>
      )}
    </XStack>
  )
}

/** Khung bo góc gom nhiều MenuRow thành một nhóm */
export function MenuGroup({ children }: { children: ReactNode }) {
  return (
    <YStack rounded="6" overflow="hidden" borderWidth={1} borderColor="border-color">
      {children}
    </YStack>
  )
}
