import { useLocalSearchParams } from 'expo-router'
import { useRef } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, type ScrollViewInstance } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Spinner, Text, XStack, YStack } from 'tamagui'

import { ChatBubble } from '@/features/ai/components/ChatBubble'
import { ChatInput, SuggestedQuestions } from '@/features/ai/components/ChatInput'
import { SummaryCard } from '@/features/ai/components/SummaryCard'
import { useAiChat } from '@/features/ai/hooks'
import { useArticle } from '@/features/news/hooks'
import { ScreenHeader } from '@/features/news/components/ScreenHeader'

// Màn hình #9 AI tóm tắt & hỏi đáp, mở từ màn chi tiết bài: router.push('/ai/' + article.id)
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
          contentContainerStyle={{ padding: 16, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center' }}
          // Có tin nhắn mới thì tự cuộn xuống cuối
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {article.data && (
            <Text fontSize="lg" fontWeight="700" numberOfLines={3}>
              {article.data.title}
            </Text>
          )}

          <SummaryCard articleId={id} />

          <Text fontWeight="700" mt="2">
            💬 Hỏi AI về bài này
          </Text>

          {chat.messages.length === 0 && <SuggestedQuestions onPick={chat.send} />}

          {chat.messages.map((message) => (
            <ChatBubble key={message.id} message={message} onRetry={() => chat.retry(message)} />
          ))}

          {chat.isPending && (
            <XStack items="center" gap="2" self="flex-start">
              <Spinner size="small" />
              <Text color="color-11">AI đang trả lời…</Text>
            </XStack>
          )}

          <Text fontSize="xs" color="color-10" text="center">
            AI chỉ trả lời dựa trên nội dung bài và có thể sai, hãy đọc bài gốc để chắc chắn.
          </Text>
        </ScrollView>

        <YStack style={{ paddingBottom: insets.bottom }} bg="background">
          <ChatInput onSend={chat.send} loading={chat.isPending} />
        </YStack>
      </KeyboardAvoidingView>
    </YStack>
  )
}
