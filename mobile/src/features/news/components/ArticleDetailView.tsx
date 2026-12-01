import { Image } from 'expo-image'
import { router, type Href } from 'expo-router'
import { openBrowserAsync } from 'expo-web-browser'
import { useEffect } from 'react'
import { ScrollView } from 'react-native'
import { Button, Spinner, Text, XStack, YStack } from 'tamagui'

import { BookmarkButton } from '@/features/bookmarks/components/BookmarkButton'
import { addToHistory } from '@/features/bookmarks/history'
import { useFontSize } from '@/features/settings/settings-store'
import type { ArticleDetail } from '@/types/article'

import { findCategory } from '../categories'
import { getErrorMessage } from '../errors'
import { formatRelativeTime } from '../format'
import { useArticle } from '../hooks'
import { ArticleBody, lineHeight } from './ArticleBody'
import { ErrorState } from './ListStates'


/**
 * Nội dung một bài: ảnh, tiêu đề, nguồn, các đoạn văn, nút mở bài gốc.
 * Dùng ở màn /article/[id] và ở cột phải khi chia 2 cột trên tablet.
 */
export function ArticleDetailView({ id }: { id: string }) {
  const { data: article, isPending, isError, error, refetch } = useArticle(id)
  // Cỡ chữ nội dung bài theo Cài đặt của người dùng (B10), mặc định 17.
  // Hook phải gọi trước các lệnh return bên dưới, nếu không React báo lỗi
  const fontSize = useFontSize()

  // Mở được bài thì ghi vào Lịch sử đọc (B6 của Dũng). Chỉ chạy lại khi sang bài khác
  const loadedId = article?.id
  useEffect(() => {
    if (article) addToHistory(article)
  }, [loadedId])

  if (isPending) {
    return (
      <YStack flex={1} items="center" justify="center">
        <Spinner size="large" />
      </YStack>
    )
  }
  if (isError) return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
      {article.imageUrl && (
        <Image
          source={{ uri: article.imageUrl }}
          style={{ width: '100%', aspectRatio: 16 / 9 }}
          contentFit="cover"
          transition={200}
        />
      )}
      <YStack p="4" gap="4" maxW={760} w="100%" self="center">
        <ArticleMeta article={article} />
        <Text fontSize={24} fontWeight="800" lineHeight={lineHeight(24, 1.3)}>
          {article.title}
        </Text>
        {/* Đặt nút lưu ngay dưới tiêu đề để không phải cuộn hết bài mới thấy. Chưa đăng nhập thì nút tự mở màn Đăng nhập */}
        <XStack>
          <BookmarkButton article={article} />
        </XStack>
        {/* Đoạn mô tả in đậm như sapo của báo */}
        <Text fontWeight="600" fontSize={fontSize} lineHeight={lineHeight(fontSize, 1.6)}>
          {article.summary}
        </Text>
        <ArticleBody article={article} fontSize={fontSize} />

        {/* Mở màn AI tóm tắt & hỏi đáp về bài này (B8) */}
        <Button onPress={() => router.push(`/ai/${article.id}` as Href)}>
          ✨ Tóm tắt & hỏi AI
        </Button>

        <Button mt="2" onPress={() => openBrowserAsync(article.url)}>
          {`Đọc bài gốc trên ${article.sourceName}`}
        </Button>
      </YStack>
    </ScrollView>
  )
}

function ArticleMeta({ article }: { article: ArticleDetail }) {
  const category = findCategory(article.category)
  return (
    <XStack items="center" gap="2" flexWrap="wrap">
      {category && (
        <Text
          fontSize="xs"
          fontWeight="700"
          color="white"
          px="2"
          py="0.5"
          rounded="1"
          style={{ backgroundColor: category.color }}
        >
          {category.name.toUpperCase()}
        </Text>
      )}
      <Text fontSize="sm" color="color-10">
        {article.sourceName} · {formatRelativeTime(article.publishedAt)}
      </Text>
    </XStack>
  )
}
