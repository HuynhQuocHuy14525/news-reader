import { useEffect, useState } from 'react'
import { Input, Text, XStack, YStack } from 'tamagui'

import { EmptyState } from '@/features/news/components/ListStates'
import { NewsSplitView } from '@/features/news/components/NewsSplitView'
import { ScreenHeader } from '@/features/news/components/ScreenHeader'
import { useSearchNews } from '@/features/news/hooks'
import { addRecentSearch, clearRecentSearches, useRecentSearches } from '@/features/news/recent-searches'
import { useDebouncedValue } from '@/features/news/use-debounced-value'

// Từ khóa gợi ý khi ô tìm kiếm còn trống
const SUGGESTIONS = ['bóng đá', 'AI', 'giá vàng', 'thời tiết', 'iPhone', 'tuyển sinh']

// Màn hình #7 Tìm kiếm
export default function SearchScreen() {
  const [text, setText] = useState('')
  const keyword = useDebouncedValue(text.trim())
  const results = useSearchNews(keyword)
  const recent = useRecentSearches()

  // Tìm ra bài thì nhớ từ khóa để lần sau bấm lại nhanh
  const found = (results.data?.pages[0]?.items.length ?? 0) > 0
  useEffect(() => {
    if (keyword && found) addRecentSearch(keyword)
  }, [keyword, found])

  return (
    <YStack flex={1} bg="background">
      <ScreenHeader title="Tìm kiếm">
        <Input
          value={text}
          onChangeText={setText}
          placeholder="Nhập từ khóa, ví dụ: bong da"
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          aria-label="Ô tìm kiếm"
        />
      </ScreenHeader>

      {keyword ? (
        <NewsSplitView query={results} emptyMessage={`Không tìm thấy bài nào có "${keyword}"`} />
      ) : (
        <YStack flex={1}>
          <YStack px="4" gap="3">
            {!!recent.data?.length && (
              <>
                <XStack items="center" justify="space-between">
                  <Text fontSize="sm" color="color-10">
                    Tìm gần đây
                  </Text>
                  <Text fontSize="sm" color="#0090FF" onPress={() => clearRecentSearches()} role="button">
                    Xóa
                  </Text>
                </XStack>
                <XStack flexWrap="wrap" gap="2">
                  {recent.data.map((s) => (
                    <Text
                      key={s}
                      px="3"
                      py="1.5"
                      rounded="full"
                      borderWidth={1}
                      borderColor="border-color"
                      bg="background press:color-3"
                      onPress={() => setText(s)}
                      role="button"
                    >
                      🕘 {s}
                    </Text>
                  ))}
                </XStack>
              </>
            )}
            <Text fontSize="sm" color="color-10">
              Gợi ý
            </Text>
            <XStack flexWrap="wrap" gap="2">
              {SUGGESTIONS.map((s) => (
                <Text
                  key={s}
                  px="3"
                  py="1.5"
                  rounded="full"
                  bg="color-3 press:color-5"
                  onPress={() => setText(s)}
                  role="button"
                >
                  {s}
                </Text>
              ))}
            </XStack>
          </YStack>
          <EmptyState icon="🔍" message="Tìm theo tiêu đề và mô tả, gõ không dấu cũng được" />
        </YStack>
      )}
    </YStack>
  )
}
