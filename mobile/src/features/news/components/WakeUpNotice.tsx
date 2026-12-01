import { useEffect, useState } from 'react'
import { Text, YStack } from 'tamagui'

/** true sau `ms` mili giây (đếm từ lúc component hiện ra) */
function useDelayedFlag(ms: number) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setOn(true), ms)
    return () => clearTimeout(timer)
  }, [ms])
  return on
}

/**
 * Dòng nhắc khi tải quá 5 giây. Backend miễn phí trên Render ngủ sau 15 phút không ai dùng,
 * lần gọi đầu phải chờ server thức dậy 30-50 giây. Báo cho người dùng biết app không bị treo.
 */
export function WakeUpNotice({ delayMs = 5000 }: { delayMs?: number }) {
  const show = useDelayedFlag(delayMs)
  if (!show) return null
  return (
    <YStack mx="4" my="3" p="3" gap="1" rounded="4" bg="color-3" role="status">
      <Text fontWeight="600">⏳ Đang đánh thức máy chủ…</Text>
      <Text fontSize="sm" color="color-11">
        Lần mở đầu tiên có thể mất tới 50 giây, các lần sau sẽ nhanh.
      </Text>
    </YStack>
  )
}
