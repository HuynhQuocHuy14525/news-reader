import { router, type Href } from 'expo-router'
import { Button, Text, XStack, YStack } from 'tamagui'

import type { User } from '@/types/user'

const PRIMARY = '#0090FF'

/** Chữ cái đầu của tên cuối cùng (kiểu tên Việt: "Đào Tiến Dũng" → "D") */
function initial(name: string) {
  const last = name.trim().split(/\s+/).pop() ?? ''
  return last.charAt(0).toUpperCase() || '?'
}

/** Thẻ thông tin tài khoản: avatar chữ cái, tên, email */
export function ProfileCard({ user }: { user: User }) {
  return (
    <XStack items="center" gap="4" p="4" rounded="6" bg="color-2" borderWidth={1} borderColor="border-color">
      <YStack w="16" h="16" rounded="full" items="center" justify="center" style={{ backgroundColor: PRIMARY }}>
        <Text fontSize="2xl" fontWeight="700" color="white">
          {initial(user.name)}
        </Text>
      </YStack>
      <YStack flex={1} minW={0} gap="1">
        <Text fontSize="xl" fontWeight="700" numberOfLines={1}>
          {user.name}
        </Text>
        <Text color="color-11" numberOfLines={1}>
          {user.email}
        </Text>
      </YStack>
    </XStack>
  )
}

/** Thẻ khi chưa đăng nhập: lời mời + nút Đăng nhập / Tạo tài khoản */
export function GuestCard() {
  return (
    <YStack gap="3" p="4" rounded="6" bg="color-2" borderWidth={1} borderColor="border-color">
      <XStack items="center" gap="3">
        <Text fontSize="4xl">👤</Text>
        <YStack flex={1} gap="1">
          <Text fontSize="lg" fontWeight="700">
            Bạn chưa đăng nhập
          </Text>
          <Text fontSize="sm" color="color-11">
            Đăng nhập để lưu bài viết và đọc lại trên mọi thiết bị.
          </Text>
        </YStack>
      </XStack>
      <XStack gap="2">
        <Button flex={1} color="white" style={{ backgroundColor: PRIMARY }} onPress={() => router.push('/login' as Href)}>
          Đăng nhập
        </Button>
        <Button flex={1} variant="outlined" onPress={() => router.push('/register' as Href)}>
          Tạo tài khoản
        </Button>
      </XStack>
    </YStack>
  )
}
