import { useState } from 'react'
import { Input, Spinner, Text, XStack, YStack } from 'tamagui'

import { MAX_QUESTION_LENGTH } from '../api'

const PRIMARY = '#0090FF'

/** Câu hỏi gợi ý, hiện khi chưa hỏi gì để người dùng bấm thử ngay */
export const SUGGESTED_QUESTIONS = [
  'Bài này nói về chuyện gì?',
  'Có số liệu nào đáng chú ý?',
  'Điều này ảnh hưởng gì tới tôi?',
  'Giải thích bài này cho người mới đọc',
]

/** Các thẻ gợi ý có viền mảnh, giống màn hình mở đầu của ChatGPT */
export function SuggestedQuestions({ onPick }: { onPick: (question: string) => void }) {
  return (
    <XStack flexWrap="wrap" gap="2">
      {SUGGESTED_QUESTIONS.map((q) => (
        <Text
          key={q}
          px="3.5"
          py="2.5"
          rounded="5"
          fontSize="sm"
          color="color-11"
          borderWidth={1}
          borderColor="border-color"
          bg="transparent press:color-2"
          onPress={() => onPick(q)}
          role="button"
        >
          {q}
        </Text>
      ))}
    </XStack>
  )
}

/**
 * Ô nhập dạng viên thuốc (bo tròn 2 đầu) với nút gửi tròn có mũi tên, kiểu ChatGPT.
 * Đang chờ AI trả lời thì khóa nút gửi.
 */
export function ChatInput({ onSend, loading }: { onSend: (question: string) => void; loading: boolean }) {
  const [text, setText] = useState('')
  const canSend = text.trim().length > 0 && !loading

  const submit = () => {
    if (!canSend) return
    onSend(text)
    setText('')
  }

  return (
    <YStack gap="1.5" px="3" pt="2" pb="2" w="100%" maxW={760} self="center">
      <XStack
        items="center"
        gap="2"
        pl="4"
        pr="1.5"
        py="1.5"
        rounded="full"
        bg="color-2"
        borderWidth={1}
        borderColor="border-color"
      >
        <Input
          flex={1}
          // Bỏ viền và nền riêng của ô nhập, để khung viên thuốc bên ngoài làm viền
          borderWidth={0}
          bg="transparent"
          px="0"
          value={text}
          onChangeText={setText}
          placeholder="Hỏi AI về bài này…"
          maxLength={MAX_QUESTION_LENGTH}
          returnKeyType="send"
          onSubmitEditing={submit}
          aria-label="Câu hỏi cho AI"
        />
        <YStack
          w="9"
          h="9"
          rounded="full"
          items="center"
          justify="center"
          bg={canSend ? undefined : 'color-5'}
          style={canSend ? { backgroundColor: PRIMARY } : undefined}
          onPress={submit}
          role="button"
          aria-label="Gửi câu hỏi"
          aria-disabled={!canSend}
        >
          {loading ? (
            <Spinner size="small" color="white" />
          ) : (
            <Text color="white" fontSize="lg" fontWeight="800">
              ↑
            </Text>
          )}
        </YStack>
      </XStack>
      <Text fontSize="xs" color="color-10" text="center">
        AI chỉ dựa trên nội dung bài và có thể sai, hãy đọc bài gốc để chắc chắn.
      </Text>
    </YStack>
  )
}
