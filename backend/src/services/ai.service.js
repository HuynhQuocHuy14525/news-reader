import { ApiError, GoogleGenAI } from '@google/genai'

// Gọi Gemini (Google). Khóa chỉ nằm trong backend/.env (AI_API_KEY), app không bao giờ thấy khóa.
// Đổi model bằng biến AI_MODEL trong .env nếu cần, không phải sửa code.
// Bản "lite": nhanh, ít bị quá tải ở gói miễn phí, đủ tốt cho tóm tắt và hỏi đáp về một bài báo.
// (Lúc thử, các bản flash lớn hơn hay báo 503 quá tải / 504 hết giờ.)
const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
// Gemini (nhất là gói miễn phí) hay báo quá tải tạm thời (503/429): tự thử lại tối đa 3 lần,
// chờ 1 giây rồi 2 giây. 3 lần x 12 giây + thời gian chờ vẫn nằm trong 40 giây app chờ (docs/api.md)
const TIMEOUT_MS = 12_000
const RETRY_OPTIONS = { attempts: 3, initialDelay: 1, maxDelay: 4 }
// Bài báo thường chỉ vài nghìn ký tự; chặn trên để một bài bất thường không làm tốn quá nhiều
const MAX_ARTICLE_CHARS = 30_000
const MAX_CACHED_SUMMARIES = 200

/** Lỗi có kèm mã HTTP, route bắt lại để trả về { error: { message } } */
export class AiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

let client = null
function getClient() {
  const apiKey = process.env.AI_API_KEY
  if (!apiKey) throw new AiError(503, 'Chức năng AI chưa được cấu hình trên máy chủ')
  client ??= new GoogleGenAI({ apiKey })
  return client
}

/** Nội dung bài đưa cho AI: tiêu đề, nguồn, các đoạn văn */
function articleText(article) {
  const body = article.content || article.summary || ''
  return [
    `Tiêu đề: ${article.title}`,
    `Nguồn: ${article.sourceName}`,
    '',
    body.length > MAX_ARTICLE_CHARS ? `${body.slice(0, MAX_ARTICLE_CHARS)}\n[...bài dài, phần sau đã được lược bớt]` : body,
  ].join('\n')
}

/** Gọi Gemini và đổi lỗi của Google thành câu tiếng Việt cho người dùng */
async function generate({ systemInstruction, contents }) {
  try {
    const response = await getClient().models.generateContent({
      model: process.env.AI_MODEL || DEFAULT_MODEL,
      contents,
      config: { systemInstruction, httpOptions: { timeout: TIMEOUT_MS, retryOptions: RETRY_OPTIONS } },
    })
    const text = response.text?.trim()
    if (!text) throw new AiError(502, 'AI không trả lời được câu này, bạn thử hỏi cách khác')
    return text
  } catch (err) {
    if (err instanceof AiError) throw err
    console.error('[ai]', err)
    if (err instanceof ApiError) {
      if (err.status === 429) throw new AiError(429, 'AI đang quá tải, vui lòng thử lại sau ít phút')
      // Khóa sai, hết hạn hoặc model không dùng được với khóa này
      if ([400, 401, 403, 404].includes(err.status)) {
        throw new AiError(503, 'Chức năng AI đang gặp sự cố cấu hình trên máy chủ')
      }
    }
    throw new AiError(502, 'AI đang bận, vui lòng thử lại sau')
  }
}

// Tóm tắt đã làm thì nhớ lại theo id bài: mở lại không phải chờ, không tốn thêm lượt gọi AI
const summaryCache = new Map()

/** Tóm tắt một bài (ArticleDetail) thành vài ý chính bằng tiếng Việt */
export async function summarizeArticle(article) {
  if (summaryCache.has(article.id)) return summaryCache.get(article.id)

  const summary = await generate({
    systemInstruction:
      'Bạn là trợ lý đọc báo. Tóm tắt bài báo người dùng gửi bằng tiếng Việt, gồm 3 đến 5 gạch đầu dòng ngắn ' +
      '(mỗi dòng bắt đầu bằng "- "), nêu các ý chính và số liệu quan trọng. ' +
      'Chỉ dùng thông tin có trong bài, không thêm ý kiến cá nhân, không mở đầu bằng câu chào.',
    contents: articleText(article),
  })

  // Giữ tối đa 200 bản tóm tắt, quá thì bỏ bản cũ nhất
  if (summaryCache.size >= MAX_CACHED_SUMMARIES) summaryCache.delete(summaryCache.keys().next().value)
  summaryCache.set(article.id, summary)
  return summary
}

/**
 * Trả lời câu hỏi về một bài, dựa trên nội dung bài và các lượt hỏi đáp trước.
 * history: [{ role: 'user' | 'assistant', content }], Gemini gọi vai trợ lý là 'model'.
 */
export async function answerQuestion(article, question, history) {
  const contents = [
    ...history.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    { role: 'user', parts: [{ text: question }] },
  ]

  return generate({
    systemInstruction:
      'Bạn là trợ lý đọc báo, trả lời câu hỏi của người dùng về bài báo dưới đây bằng tiếng Việt, ngắn gọn, dễ hiểu. ' +
      'Chỉ dựa vào nội dung bài. Nếu bài không nhắc tới điều được hỏi thì nói rõ là bài không đề cập, không tự bịa. ' +
      // App hiện văn bản thuần, không hiểu Markdown: dấu ** hay * sẽ hiện nguyên ra màn hình
      'Trả lời dạng văn bản thuần, viết hoa đúng chính tả, không dùng Markdown (không **in đậm**, không dấu *); ' +
      'cần liệt kê thì mỗi ý một dòng bắt đầu bằng "- ".\n\n' +
      `--- BÀI BÁO ---\n${articleText(article)}`,
    contents,
  })
}
