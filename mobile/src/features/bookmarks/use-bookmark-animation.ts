import {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

/**
 * Hiệu ứng cho nút lưu bài (bước B11), chạy trên luồng UI nên mượt kể cả khi JS đang bận:
 * - Lưu: icon phóng to, nghiêng nhẹ rồi nảy về (lò xo), kèm vòng tròn lan ra và mờ dần
 * - Bỏ lưu: icon co lại một chút rồi trở về
 * Máy bật "Giảm chuyển động" thì Reanimated tự bỏ qua hiệu ứng.
 */
export function useBookmarkAnimation() {
  const scale = useSharedValue(1)
  const rotate = useSharedValue(0)
  const ring = useSharedValue(0)

  const play = (saving: boolean) => {
    if (saving) {
      scale.value = withSequence(withTiming(1.4, { duration: 120 }), withSpring(1, { damping: 6, stiffness: 220 }))
      rotate.value = withSequence(withTiming(-12, { duration: 120 }), withSpring(0, { damping: 8 }))
      // Vòng tròn chạy từ 0 đến 1 rồi đặt lại 0 để lần sau chạy tiếp
      ring.value = 0
      ring.value = withTiming(1, { duration: 450 }, () => {
        ring.value = 0
      })
    } else {
      scale.value = withSequence(withTiming(0.75, { duration: 90 }), withSpring(1, { damping: 10 }))
    }
  }

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }))

  // Vòng tròn: to dần từ 0.6 lên 2 lần, đồng thời mờ dần
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value === 0 ? 0 : 0.5 * (1 - ring.value),
    transform: [{ scale: 0.6 + ring.value * 1.4 }],
  }))

  return { iconStyle, ringStyle, play }
}
