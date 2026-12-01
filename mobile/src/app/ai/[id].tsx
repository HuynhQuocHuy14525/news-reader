import { useLocalSearchParams } from 'expo-router'
import { useRef } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, type ScrollViewInstance } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, XStack, YStack } from 'tamagui'

import { ChatBubble, TypingIndicator } from '@/features/ai/components/ChatBubble'
import { ChatInput, SuggestedQuestions } from '@/features/ai/components/ChatInput'
import { SummaryCard } from '@/features/ai/components/SummaryCard'
import { useAiChat } from '@/features/ai/hooks'
import { useArticle } from '@/features/news/hooks'
import { ScreenHeader } from '@/features/news/components/ScreenHeader'

// Màn hình #9 AI tóm tắt & hỏi đáp (giao diện kiểu ChatGPT), mở từ màn chi tiết bài: router.push('/ai/' + article.id)
export default function AiScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()
  // Chỉ để hiện tiêu đề bài; nội dung bài thì backend tự lấy khi gọi AI
  const article = useArticle(id)
  const chat = useAiChat(id)
  const scrollRef = useRef<ScrollViewInstance>(null)

  return (
    <YStack flex={1} bg="background">
      <ScreenHeader title="Trợ lý AI" subtitle="Tóm tắt & hỏi đáp" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          // Một cột ở giữa, rộng tối đa 760px như ChatGPT; màn nhỏ thì chiếm hết chiều ngang
          contentContainerStyle={{ padding: 16, gap: 24, maxWidth: 760, width: '100%', alignSelf: 'center' }}
          // Có tin nhắn mới thì tự cuộn xuống cuối
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {/* Bài đang hỏi: dòng nhỏ, mờ, để biết AI đang nói về bài nào */}
          {article.data && (
            <XStack gap="2" px="3" py="2.5" rounded="4" bg="color-2" items="center">
              <Text fontSize="sm">📰</Text>
              <Text flex={1} fontSize="sm" color="color-11" numberOfLines={2}>
                {article.data.title}
              </Text>
            </XStack>
          )}

          <SummaryCard articleId={id} />

          {chat.messages.map((message) => (
            <ChatBubble key={message.id} message={message} onRetry={() => chat.retry(message)} />
          ))}

          {chat.isPending && <TypingIndicator />}

          {chat.messages.length === 0 && <SuggestedQuestions onPick={chat.send} />}
        </ScrollView>

        <YStack style={{ paddingBottom: insets.bottom }} bg="background">
          <ChatInput onSend={chat.send} loading={chat.isPending} />
        </YStack>
      </KeyboardAvoidingView>
    </YStack>
  )
}
