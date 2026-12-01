import { useEffect, type ReactNode } from 'react'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { Text, XStack, YStack } from 'tamagui'

import type { ChatMessage } from '../hooks'
import { useMessageText } from '../text-style'

const PRIMARY = '#0090FF'

/** Avatar tròn nhỏ của AI, giống ChatGPT */
function AiAvatar() {
  return (
    <YStack w="8" h="8" rounded="full" items="center" justify="center" style={{ backgroundColor: `${PRIMARY}22` }}>
      <Text fontSize="sm">✨</Text>
    </YStack>
  )
}

/** Một lượt của AI: avatar bên trái, nội dung không có khung bên phải */
export function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <XStack gap="3" items="flex-start">
      <AiAvatar />
      <YStack flex={1} minW={0} gap="2" pt="1">
        {children}
      </YStack>
    </XStack>
  )
}

/** Hiện câu trả lời của AI: dòng bắt đầu bằng "- " thành gạch đầu dòng, còn lại là đoạn văn */
export function RichText({ content }: { content: string }) {
  const text = useMessageText()
  return (
    <YStack gap="2">
      {content
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const bullet = /^[-•*]\s+/.test(line)
          const body = bullet ? line.replace(/^[-•*]\s+/, '') : line
          return bullet ? (
            <XStack key={i} gap="2" pl="1">
              <Text {...text} color="color-10">
                •
              </Text>
              <Text {...text} flex={1}>
                {body}
              </Text>
            </XStack>
          ) : (
            <Text key={i} {...text}>
              {body}
            </Text>
          )
        })}
    </YStack>
  )
}

/** Một chấm nhấp nháy, các chấm lệch nhau một chút tạo hiệu ứng "đang gõ" */
function Dot({ delay }: { delay: number }) {
  const opacity = useSharedValue(0.3)
  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(1, { duration: 350 }), withTiming(0.3, { duration: 350 })), -1),
    )
  }, [delay, opacity])
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return (
    <Animated.View style={style}>
      <YStack w="2" h="2" rounded="full" bg="color-10" />
    </Animated.View>
  )
}

/** 3 chấm "AI đang trả lời…" */
export function TypingIndicator() {
  return (
    <AssistantRow>
      <XStack gap="1.5" py="2" aria-label="AI đang trả lời">
        <Dot delay={0} />
        <Dot delay={150} />
        <Dot delay={300} />
      </XStack>
    </AssistantRow>
  )
}

/** Một tin nhắn: câu hỏi của người dùng là bong bóng xám bên phải, câu trả lời của AI không có khung */
export function ChatBubble({ message, onRetry }: { message: ChatMessage; onRetry: () => void }) {
  const text = useMessageText()

  if (message.role === 'assistant') {
    return (
      <AssistantRow>
        <RichText content={message.content} />
      </AssistantRow>
    )
  }

  return (
    <YStack self="flex-end" maxW="80%" gap="1" items="flex-end">
      <YStack px="4" py="2.5" rounded="6" bg="color-3" opacity={message.failed ? 0.6 : 1}>
        <Text {...text}>{message.content}</Text>
      </YStack>
      {message.failed && (
        <Text fontSize="xs" color="red" onPress={onRetry} role="button">
          Gửi không được · Bấm để gửi lại
        </Text>
      )}
    </YStack>
  )
}
