import { useState } from 'react'
import { Button, Input, Spinner, Text, XStack, YStack } from 'tamagui'

import { MAX_QUESTION_LENGTH } from '../api'

const PRIMARY = '#0090FF'

/** Câu hỏi gợi ý, hiện khi chưa hỏi gì để người dùng bấm thử ngay */
export const SUGGESTED_QUESTIONS = [
  'Bài này nói về chuyện gì?',
  'Có số liệu nào đáng chú ý?',
  'Điều này ảnh hưởng gì tới tôi?',
]

export function SuggestedQuestions({ onPick }: { onPick: (question: string) => void }) {
  return (
    <YStack gap="2">
      <Text fontSize="sm" color="color-10">
        Gợi ý câu hỏi
      </Text>
      <XStack flexWrap="wrap" gap="2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <Text
            key={q}
            px="3"
            py="2"
            rounded="full"
            fontSize="sm"
            bg="color-3 press:color-5"
            onPress={() => onPick(q)}
            role="button"
          >
            {q}
          </Text>
        ))}
      </XStack>
    </YStack>
  )
}

/** Ô nhập câu hỏi + nút gửi. Đang chờ AI trả lời thì khóa nút gửi */
export function ChatInput({ onSend, loading }: { onSend: (question: string) => void; loading: boolean }) {
  const [text, setText] = useState('')
  const canSend = text.trim().length > 0 && !loading

  const submit = () => {
    if (!canSend) return
    onSend(text)
    setText('')
  }

  return (
    <XStack gap="2" p="3" items="center" borderTopWidth={1} borderColor="border-color" bg="background">
      <Input
        flex={1}
        value={text}
        onChangeText={setText}
        placeholder="Hỏi AI về bài này…"
        maxLength={MAX_QUESTION_LENGTH}
        returnKeyType="send"
        onSubmitEditing={submit}
        aria-label="Câu hỏi cho AI"
      />
      <Button
        color="white"
        style={{ backgroundColor: PRIMARY }}
        opacity={canSend ? 1 : 0.5}
        disabled={!canSend}
        onPress={submit}
        aria-label="Gửi câu hỏi"
      >
        {loading ? <Spinner color="white" /> : 'Gửi'}
      </Button>
    </XStack>
  )
}
