import { apiClient } from '@/services/api-client'

// Gọi API AI (docs/api.md, mục "AI"). App chỉ gửi id bài, backend tự lấy nội dung và gọi Gemini

/** Một lượt trong cuộc hỏi đáp, đúng dạng `history` của POST /ai/chat */
export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

// AI mất vài giây, backend trên Render có thể đang ngủ (~50 giây để thức dậy) rồi mới gọi Gemini,
// nên chờ lâu hơn mức 60 giây mặc định của apiClient
const AI_TIMEOUT_MS = 90 * 1000

/** Giới hạn của backend (docs/api.md) */
export const MAX_QUESTION_LENGTH = 500

// POST /ai/summary
export async function fetchSummary(articleId: string) {
  const { data } = await apiClient.post<{ summary: string }>(
    '/ai/summary',
    { articleId },
    { timeout: AI_TIMEOUT_MS },
  )
  return data.summary
}

// POST /ai/chat
export async function askQuestion(params: { articleId: string; question: string; history: ChatTurn[] }) {
  const { data } = await apiClient.post<{ answer: string }>('/ai/chat', params, { timeout: AI_TIMEOUT_MS })
  return data.answer
}
