import { Router } from 'express'

import { AiError, answerQuestion, summarizeArticle } from '../services/ai.service.js'
import { getArticleDetail } from '../services/rss.service.js'

const router = Router()

const MAX_QUESTION_LENGTH = 500
// Chỉ gửi cho AI vài lượt gần nhất, đủ để hiểu ngữ cảnh mà không tốn quá nhiều
const MAX_HISTORY_TURNS = 10
const MAX_TURN_LENGTH = 4000

function sendError(res, status, message) {
  res.status(status).json({ error: { message } })
}

/** Lấy bài theo articleId trong body; không có bài thì báo lỗi luôn */
async function loadArticle(body) {
  const articleId = typeof body?.articleId === 'string' ? body.articleId.trim() : ''
  if (!articleId) throw new AiError(400, 'Thiếu mã bài viết')
  // Hàm của phần tin tức (A1): trả về null nếu không tìm thấy bài
  const article = await getArticleDetail(articleId)
  if (!article) throw new AiError(404, 'Không tìm thấy bài viết')
  return article
}

/** Chỉ giữ các lượt hợp lệ { role: 'user' | 'assistant', content }, cắt bớt cho gọn */
function readHistory(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter((t) => (t?.role === 'user' || t?.role === 'assistant') && typeof t.content === 'string' && t.content.trim())
    .slice(-MAX_HISTORY_TURNS)
    .map((t) => ({ role: t.role, content: t.content.trim().slice(0, MAX_TURN_LENGTH) }))
}

// POST /api/ai/summary  { articleId } → { summary }
router.post('/summary', async (req, res) => {
  const article = await loadArticle(req.body)
  res.json({ summary: await summarizeArticle(article) })
})

// POST /api/ai/chat  { articleId, question, history? } → { answer }
router.post('/chat', async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : ''
  if (!question) return sendError(res, 400, 'Vui lòng nhập câu hỏi')
  if (question.length > MAX_QUESTION_LENGTH) {
    return sendError(res, 400, `Câu hỏi tối đa ${MAX_QUESTION_LENGTH} ký tự`)
  }

  const article = await loadArticle(req.body)
  const answer = await answerQuestion(article, question, readHistory(req.body?.history))
  res.json({ answer })
})

// Express 5 tự chuyển lỗi của hàm async tới đây; trả đúng dạng lỗi chung của API
router.use((err, req, res, next) => {
  if (err instanceof AiError) return sendError(res, err.status, err.message)
  console.error('[ai]', err)
  sendError(res, 500, 'Lỗi máy chủ, vui lòng thử lại sau')
})

export default router
