import { Text } from 'tamagui'

import { getErrorMessage } from '@/features/news/errors'

import { useSummary } from '../hooks'
import { AssistantRow, RichText, TypingIndicator } from './ChatBubble'

/** Tin nhắn đầu tiên của AI: tóm tắt bài. Đang tải thì hiện 3 chấm, lỗi thì có nút thử lại */
export function SummaryCard({ articleId }: { articleId: string }) {
  const { data, isPending, isError, error, refetch, isFetching } = useSummary(articleId)

  if (isPending) return <TypingIndicator />

  return (
    <AssistantRow>
      <Text fontSize="sm" fontWeight="700" color="color-11">
        Tóm tắt bài viết
      </Text>
      {isError ? (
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
    </AssistantRow>
  )
}
