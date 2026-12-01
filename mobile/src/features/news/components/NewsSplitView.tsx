import { useState, type ComponentProps, type ReactNode } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Text, XStack, YStack } from 'tamagui'

import { useResponsive } from '@/hooks/use-responsive'

import { ArticleDetailView } from './ArticleDetailView'
import { NewsList } from './NewsList'

type NewsSplitViewProps = Omit<ComponentProps<typeof NewsList>, 'onPressArticle' | 'selectedId'> & {
  /**
   * Tiêu đề màn hình (ScreenHeader). Màn hẹp: nằm trên danh sách như bình thường.
   * Màn rộng: chỉ nằm trên cột danh sách bên trái, để cột đọc bài bên phải cao trọn màn hình
   * (điện thoại xoay ngang rất thấp, đặt tiêu đề ngang cả màn thì chỗ đọc bài còn quá ít).
   */
  header?: ReactNode
}

/**
 * Danh sách bài tự đổi theo độ rộng màn hình:
 * - Điện thoại dọc: chỉ có danh sách, bấm bài thì mở màn chi tiết.
 * - Tablet / xoay ngang: chia 2 cột, bấm bài bên trái thì nội dung hiện bên phải.
 */
export function NewsSplitView({ header, ...props }: NewsSplitViewProps) {
  const { isWide, listWidth } = useResponsive()
  const insets = useSafeAreaInsets()
  const [selectedId, setSelectedId] = useState<string>()

  if (!isWide) {
    return (
      <YStack flex={1}>
        {header}
        <NewsList {...props} />
      </YStack>
    )
  }

  // Chưa chọn bài nào thì mở sẵn bài đầu tiên cho cột phải khỏi trống
  const firstId = props.query.data?.pages[0]?.items[0]?.id
  const shownId = selectedId ?? firstId

  return (
    <XStack flex={1}>
      <YStack w={listWidth} borderRightWidth={1} borderColor="border-color">
        {header}
        <NewsList {...props} selectedId={shownId} onPressArticle={(a) => setSelectedId(a.id)} />
      </YStack>
      {/* Cột đọc bài cao từ đỉnh màn hình xuống, chỉ chừa thanh trạng thái (và tai thỏ khi xoay ngang) */}
      <YStack flex={1} style={{ paddingTop: insets.top, paddingRight: insets.right }}>
        {shownId ? (
          // key: đổi bài thì tạo lại khung để cuộn về đầu bài mới
          <ArticleDetailView key={shownId} id={shownId} />
        ) : (
          <YStack flex={1} items="center" justify="center">
            <Text color="color-10">Chọn một bài để đọc</Text>
          </YStack>
        )}
      </YStack>
    </XStack>
  )
}
