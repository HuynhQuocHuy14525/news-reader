import { Button, Spinner, Text, XStack, YStack } from 'tamagui'

import { getErrorMessage } from '@/features/news/errors'

import { useMessageText } from '../text-style'

import { useSummary } from '../hooks'

/** Khung tóm tắt bài bằng AI: đang tải thì có vòng xoay, lỗi thì có nút thử lại */
export function SummaryCard({ articleId }: { articleId: string }) {
  const { data, isPending, isError, error, refetch, isFetching } = useSummary(articleId)
  const text = useMessageText()

  return (
    <YStack gap="3" p="4" rounded="6" bg="color-2" borderWidth={1} borderColor="border-color">
      <Text fontWeight="700">✨ Tóm tắt nhanh</Text>

      {isPending ? (
        <XStack items="center" gap="3">
          <Spinner />
          <Text color="color-11">AI đang đọc bài…</Text>
        </XStack>
      ) : isError ? (
        <YStack gap="3">
          <Text color="red">{getErrorMessage(error)}</Text>
          <Button self="flex-start" onPress={() => refetch()} disabled={isFetching}>
            Thử lại
          </Button>
        </YStack>
      ) : (
        // Mỗi ý một dòng "- ...", tách ra để hiện thành danh sách có dấu chấm
        <YStack gap="2">
          {data
            .split('\n')
            .map((line) => line.replace(/^\s*[-•*]\s*/, '').trim())
            .filter(Boolean)
            .map((point) => (
              <XStack key={point} gap="2">
                <Text color="#0090FF">•</Text>
                <Text flex={1} {...text}>
                  {point}
                </Text>
              </XStack>
            ))}
        </YStack>
      )}
    </YStack>
  )
}
