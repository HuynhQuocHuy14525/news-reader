import { Text, YStack } from 'tamagui'

import { useMessageText } from '../text-style'

import type { ChatMessage } from '../hooks'

const PRIMARY = '#0090FF'

/** Một tin nhắn: câu hỏi của người dùng bên phải (nền xanh), câu trả lời của AI bên trái */
export function ChatBubble({ message, onRetry }: { message: ChatMessage; onRetry: () => void }) {
  const mine = message.role === 'user'
  const text = useMessageText()
  return (
    <YStack self={mine ? 'flex-end' : 'flex-start'} maxW="85%" gap="1">
      <YStack
        px="3.5"
        py="2.5"
        rounded="5"
        bg={mine ? undefined : 'color-3'}
        style={mine ? { backgroundColor: PRIMARY, opacity: message.failed ? 0.6 : 1 } : undefined}
      >
        <Text color={mine ? 'white' : 'color'} {...text}>
          {message.content}
        </Text>
      </YStack>
      {message.failed && (
        <Text fontSize="xs" color="red" self="flex-end" onPress={onRetry} role="button">
          Gửi không được · Bấm để gửi lại
        </Text>
      )}
    </YStack>
  )
}
