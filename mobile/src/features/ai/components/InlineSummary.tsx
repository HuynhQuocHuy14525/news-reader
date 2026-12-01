import { router, type Href } from 'expo-router'
import { Spinner, Text, XStack, YStack } from 'tamagui'

import { getErrorMessage } from '@/features/news/errors'

import { useSummary } from '../hooks'
import { RichText } from './ChatBubble'

/**
 * Tóm tắt AI hiện ngay trong màn chi tiết bài, dưới hàng nút, không phải chuyển màn.
 * Dùng chung cache với màn AI (cùng useSummary), nên mở màn AI sau đó không phải chờ tóm tắt lại.
 */
export function InlineSummary({ articleId, color }: { articleId: string; color: string }) {
  const { data, isPending, isError, error, refetch, isFetching } = useSummary(articleId)

  return (
    <YStack p="3" gap="2" rounded="4" borderWidth={1} style={{ borderColor: color }} bg="color-2">
      <Text fontSize="sm" fontWeight="700" style={{ color }}>
        ✨ Tóm tắt bằng AI
      </Text>

      {isPending ? (
        <XStack items="center" gap="2">
          <Spinner size="small" />
          <Text color="color-11">AI đang đọc bài và tóm tắt…</Text>
        </XStack>
      ) : isError ? (
        <>
          <Text color="red">{getErrorMessage(error)}</Text>
          <Text
            color="#0090FF"
            fontWeight="600"
            self="flex-start"
            onPress={() => !isFetching && refetch()}
            role="button"
          >
            {isFetching ? 'Đang thử lại…' : '↻ Thử lại'}
          </Text>
        </>
      ) : (
        <RichText content={data} />
      )}

      <Text
        fontWeight="600"
        self="flex-start"
        style={{ color }}
        onPress={() => router.push(`/ai/${articleId}` as Href)}
        role="button"
      >
        Hỏi thêm AI về bài này →
      </Text>
      <Text fontSize="xs" color="color-10">
        AI chỉ dựa trên nội dung bài và có thể sai, hãy đọc bài để chắc chắn.
      </Text>
    </YStack>
  )
}
