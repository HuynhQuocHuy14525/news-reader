import Constants from 'expo-constants'
import { router, type Href } from 'expo-router'
import { Alert, ScrollView } from 'react-native'
import { Separator, Spinner, Text, YStack } from 'tamagui'

import { useAuth, useLogout } from '@/features/auth/hooks'
import { MenuGroup, MenuRow } from '@/features/auth/components/MenuRow'
import { GuestCard, ProfileCard } from '@/features/auth/components/ProfileCard'
import { useHistory } from '@/features/bookmarks/history'
import { useBookmarks } from '@/features/bookmarks/hooks'
import { ScreenHeader } from '@/features/news/components/ScreenHeader'
import { useSettings } from '@/features/settings/settings-store'

const THEME_LABELS = { system: 'Theo máy', light: 'Sáng', dark: 'Tối' } as const

// Màn hình #12 Cá nhân: tài khoản, bài đã lưu, lịch sử đọc, cài đặt, đăng xuất
export default function ProfileScreen() {
  const { user, isLoading } = useAuth()
  const logout = useLogout()
  const bookmarks = useBookmarks()
  const history = useHistory()
  const settings = useSettings()

  // Hỏi lại cho chắc, tránh bấm nhầm. Lịch sử và cài đặt lưu trên máy nên vẫn giữ sau khi đăng xuất
  const confirmLogout = () =>
    Alert.alert('Đăng xuất?', 'Bạn sẽ cần đăng nhập lại để xem bài đã lưu.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: logout },
    ])

  return (
    <YStack flex={1} bg="background">
      <ScreenHeader title="Cá nhân" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 20, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        {isLoading ? <Spinner my="4" /> : user ? <ProfileCard user={user} /> : <GuestCard />}

        <MenuGroup>
          <MenuRow
            icon="🔖"
            label="Bài đã lưu"
            // Chưa đăng nhập thì không có số, bấm vào tab Đã lưu sẽ thấy lời mời đăng nhập
            value={user && bookmarks.data ? `${bookmarks.data.length} bài` : undefined}
            onPress={() => router.push('/bookmarks' as Href)}
          />
          <Separator />
          <MenuRow
            icon="🕘"
            label="Lịch sử đọc"
            value={history.data ? `${history.data.length} bài` : undefined}
            onPress={() => router.push('/history' as Href)}
          />
          <Separator />
          <MenuRow
            icon="⚙️"
            label="Cài đặt"
            value={THEME_LABELS[settings.theme]}
            onPress={() => router.push('/settings' as Href)}
          />
        </MenuGroup>

        {user && (
          <MenuGroup>
            <MenuRow icon="🚪" label="Đăng xuất" color="red" onPress={confirmLogout} />
          </MenuGroup>
        )}

        {/* Phiên bản lấy từ "version" trong app.json */}
        <Text fontSize="xs" color="color-10" text="center">
          News Reader · phiên bản {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </ScrollView>
    </YStack>
  )
}
