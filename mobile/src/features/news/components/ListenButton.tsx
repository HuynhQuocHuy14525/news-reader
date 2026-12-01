import * as Speech from 'expo-speech'
import { useEffect, useState } from 'react'
import { Button } from 'tamagui'

import type { ArticleDetail } from '@/types/article'

/** Các đoạn chữ của bài theo thứ tự: tiêu đề, sapo, rồi nội dung (bỏ ảnh) */
function articleParagraphs(article: ArticleDetail) {
  const body = article.blocks?.length
    ? article.blocks.flatMap((b) => (b.type === 'image' ? [] : [b.text]))
    : article.content.split('\n\n')
  return [article.title, article.summary, ...body.filter((p) => p !== article.summary)]
    .map((p) => p.trim())
    .filter(Boolean)
}

/** Máy đọc giới hạn độ dài mỗi lần (Speech.maxSpeechInputLength), nên cắt đoạn dài thành nhiều phần */
function toChunks(paragraphs: string[], max = Math.min(Speech.maxSpeechInputLength || 4000, 3000)) {
  return paragraphs.flatMap((p) => {
    if (p.length <= max) return [p]
    const parts: string[] = []
    let current = ''
    for (const raw of p.match(/[^.!?…]+[.!?…]*/g) ?? [p]) {
      const sentence = raw.trim()
      if (!sentence) continue
      if (current && (current + ' ' + sentence).length > max) {
        parts.push(current)
        current = ''
      }
      current = current ? `${current} ${sentence}` : sentence.slice(0, max)
    }
    if (current) parts.push(current)
    return parts
  })
}

/**
 * Nút nghe đọc bài bằng giọng tiếng Việt của máy (expo-speech).
 * Bấm lần nữa để dừng. Rời màn bài thì tự dừng.
 */
export function ListenButton({ article }: { article: ArticleDetail }) {
  const [speaking, setSpeaking] = useState(false)

  // Rời màn hình hoặc chuyển sang bài khác thì dừng đọc
  useEffect(() => {
    return () => {
      Speech.stop()
    }
  }, [article.id])

  const toggle = async () => {
    if (speaking) {
      await Speech.stop()
      setSpeaking(false)
      return
    }
    const chunks = toChunks(articleParagraphs(article))
    if (!chunks.length) return
    setSpeaking(true)
    // Gọi speak nhiều lần thì máy tự xếp hàng đọc lần lượt; đọc xong phần cuối thì đổi lại nút
    chunks.forEach((text, i) => {
      const last = i === chunks.length - 1
      Speech.speak(text, {
        language: 'vi-VN',
        rate: 1,
        onDone: last ? () => setSpeaking(false) : undefined,
        onStopped: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      })
    })
  }

  return (
    <Button variant="outlined" onPress={toggle} aria-label={speaking ? 'Dừng đọc' : 'Nghe đọc bài'} aria-pressed={speaking}>
      {speaking ? '⏹ Dừng đọc' : '🔊 Nghe bài'}
    </Button>
  )
}
