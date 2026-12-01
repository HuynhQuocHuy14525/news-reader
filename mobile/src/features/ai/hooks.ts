import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { askQuestion, fetchSummary, type ChatTurn } from './api'

/** Tóm tắt một bài. Đã tóm tắt thì giữ trong cache, mở lại không gọi API nữa */
export function useSummary(articleId: string) {
  return useQuery({
    queryKey: ['ai', 'summary', articleId],
    queryFn: () => fetchSummary(articleId),
    staleTime: Infinity,
    // Backend đã tự thử lại khi Gemini quá tải, app không thử thêm cho khỏi chờ lâu
    retry: false,
  })
}

export interface ChatMessage extends ChatTurn {
  id: string
  /** Câu hỏi gửi bị lỗi, hiện nút gửi lại */
  failed?: boolean
}

/**
 * Cuộc hỏi đáp về một bài. Câu hỏi hiện ngay khi gửi, câu trả lời thêm vào khi AI trả lời xong.
 * Mỗi lần hỏi gửi kèm các lượt trước để AI hiểu ngữ cảnh ("giải thích thêm ý đó").
 */
export function useAiChat(articleId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const mutation = useMutation({ mutationFn: askQuestion })

  const send = (question: string, previous: ChatMessage[] = messages) => {
    const text = question.trim()
    if (!text || mutation.isPending) return

    // Lịch sử gửi lên: chỉ các lượt hỏi đáp thành công
    const history = previous.filter((m) => !m.failed).map(({ role, content }) => ({ role, content }))
    const userMessage: ChatMessage = { id: `${Date.now()}`, role: 'user', content: text }
    setMessages([...previous, userMessage])

    mutation.mutate(
      { articleId, question: text, history },
      {
        onSuccess: (answer) =>
          setMessages((list) => [...list, { id: `${Date.now()}-ai`, role: 'assistant', content: answer }]),
        onError: () =>
          setMessages((list) => list.map((m) => (m.id === userMessage.id ? { ...m, failed: true } : m))),
      },
    )
  }

  /** Gửi lại câu hỏi bị lỗi: bỏ nó khỏi danh sách rồi gửi như câu mới */
  const retry = (message: ChatMessage) => send(message.content, messages.filter((m) => m.id !== message.id))

  return { messages, send, retry, isPending: mutation.isPending, error: mutation.error }
}
