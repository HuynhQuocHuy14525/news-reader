import { useFontSize } from '@/features/settings/settings-store'

/**
 * Khoảng cách dòng. Tamagui hiểu lineHeight là hệ số nhân với cỡ chữ trên cả điện thoại
 * lẫn web, nên chỉ truyền hệ số (1.6), không truyền số px (truyền 27 thành cách 27 dòng).
 */
export function lineHeight(_fontSize: number, ratio = 1.6) {
  return ratio
}

/** Cỡ chữ + khoảng cách dòng cho nội dung trò chuyện, theo cỡ chữ người dùng chọn trong Cài đặt */
export function useMessageText() {
  const fontSize = useFontSize()
  return { fontSize, lineHeight: lineHeight(fontSize) }
}
