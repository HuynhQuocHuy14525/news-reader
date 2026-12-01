import { Image } from 'expo-image'
import { router, type Href } from 'expo-router'
import { openBrowserAsync } from 'expo-web-browser'
import { useEffect, useState } from 'react'
import { ScrollView } from 'react-native'
import { Button, Spinner, Text, XStack, YStack } from 'tamagui'

import { BookmarkButton } from '@/features/bookmarks/components/BookmarkButton'
import { InlineSummary } from '@/features/ai/components/InlineSummary'
import { addToHistory } from '@/features/bookmarks/history'
import { useResponsive } from '@/hooks/use-responsive'
import { useFontSize } from '@/features/settings/settings-store'
import type { ArticleDetail } from '@/types/article'

import { findCategory } from '../categories'
import { getErrorMessage } from '../errors'
import { formatRelativeTime } from '../format'
import { useArticle } from '../hooks'
import { ArticleBody, lineHeight } from './ArticleBody'
import { ListenButton } from './ListenButton'
import { ErrorState } from './ListStates'
import { WakeUpNotice } from './WakeUpNotice'

const AI_COLOR = '#7C3AED'


/**
 * Nội dung một bài: ảnh, tiêu đề, nguồn, các đoạn văn, nút mở bài gốc.
 * Dùng ở màn /article/[id] và ở cột phải khi chia 2 cột trên tablet.
 */
export function ArticleDetailView({ id }: { id: string }) {
  const { data: article, isPending, isError, error, refetch } = useArticle(id)
  // Cỡ chữ nội dung bài theo Cài đặt của người dùng (B10), mặc định 17.
  // Hook phải gọi trước các lệnh return bên dưới, nếu không React báo lỗi
  const fontSize = useFontSize()
  // Màn thấp (điện thoại xoay ngang): ảnh bìa tối đa 40% chiều cao để còn chỗ thấy tiêu đề và nội dung
  const { height } = useResponsive()
  const coverMaxHeight = height < 500 ? Math.round(height * 0.4) : undefined
  // Đang mở tóm tắt AI của bài nào. Lưu theo id để sang bài khác (màn chia đôi trên tablet) thì tự đóng
  const [summaryFor, setSummaryFor] = useState<string | null>(null)

  // Mở được bài thì ghi vào Lịch sử đọc (B6 của Dũng). Chỉ chạy lại khi sang bài khác
  const loadedId = article?.id
  useEffect(() => {
    if (article) addToHistory(article)
  }, [loadedId])

  if (isPending) {
    return (
      <YStack flex={1} items="center" justify="center">
        <Spinner size="large" />
        <WakeUpNotice />
      </YStack>
    )
  }
  if (isError) return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />

  const showSummary = summaryFor === article.id

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
      {article.imageUrl && (
        <Image
          source={{ uri: article.imageUrl }}
          style={{ width: '100%', aspectRatio: 16 / 9, maxHeight: coverMaxHeight }}
          contentFit="cover"
          transition={200}
        />
      )}
      <YStack p="4" gap="4" maxW={760} w="100%" self="center">
        <ArticleMeta article={article} />
        <Text fontSize={24} fontWeight="800" lineHeight={lineHeight(24, 1.3)}>
          {article.title}
        </Text>
        {/* Nút lưu và nút AI ngay dưới tiêu đề, không phải cuộn hết bài mới thấy.
            Chưa đăng nhập thì nút lưu tự mở màn Đăng nhập */}
        <XStack gap="2" flexWrap="wrap">
          <BookmarkButton article={article} />
          <Button
            color="white"
            style={{ backgroundColor: AI_COLOR }}
            onPress={() => setSummaryFor(showSummary ? null : article.id)}
            aria-expanded={showSummary}
          >
            {showSummary ? '✨ Ẩn tóm tắt' : '✨ Tóm tắt bằng AI'}
          </Button>
          <ListenButton article={article} />
        </XStack>

        {/* Bấm nút thì tóm tắt hiện ngay dưới đây, không phải chuyển sang màn AI */}
        {showSummary && <InlineSummary articleId={article.id} color={AI_COLOR} />}
        {/* Đoạn mô tả in đậm như sapo của báo */}
        <Text fontWeight="600" fontSize={fontSize} lineHeight={lineHeight(fontSize, 1.6)}>
          {article.summary}
        </Text>
        <ArticleBody article={article} fontSize={fontSize} />

        {/* Đọc xong muốn hỏi thêm thì có nút AI ở cuối bài */}
        <AiButton articleId={article.id} label="✨ Hỏi AI về bài này" />

        <Button mt="2" onPress={() => openBrowserAsync(article.url)}>
          {`Đọc bài gốc trên ${article.sourceName}`}
        </Button>
      </YStack>
    </ScrollView>
  )
}

/** Mở màn AI hỏi đáp về bài này (B8) */
function AiButton({ articleId, label }: { articleId: string; label: string }) {
  return (
    <Button color="white" style={{ backgroundColor: AI_COLOR }} onPress={() => router.push(`/ai/${articleId}` as Href)}>
      {label}
    </Button>
  )
}

/** Số phút đọc ước tính: đếm chữ trong bài, người đọc trung bình khoảng 200 chữ một phút */
function readingMinutes(article: ArticleDetail) {
  const text = article.blocks?.length
    ? article.blocks.map((b) => (b.type === 'image' ? '' : b.text)).join(' ')
    : article.content
  const words = `${article.summary} ${text}`.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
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
        {article.sourceName} · {formatRelativeTime(article.publishedAt)} · {readingMinutes(article)} phút đọc
      </Text>
    </XStack>
  )
}
