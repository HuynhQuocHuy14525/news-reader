import { Platform } from 'react-native'

import { useFontSize } from '@/features/settings/settings-store'

/**
 * Khoảng cách dòng = cỡ chữ x hệ số. Trên điện thoại lineHeight tính bằng px,
 * còn trên web một số không có đơn vị bị hiểu là hệ số nhân (viết 22 thành cách 22 dòng!),
 * nên phải tách 2 trường hợp (giống ArticleDetailView của phần A).
 */
export function lineHeight(fontSize: number, ratio = 1.6) {
  return Platform.OS === 'web' ? ratio : Math.round(fontSize * ratio)
}

/** Cỡ chữ + khoảng cách dòng cho nội dung trò chuyện, theo cỡ chữ người dùng chọn trong Cài đặt */
export function useMessageText() {
  const fontSize = useFontSize()
  return { fontSize, lineHeight: lineHeight(fontSize) }
}
