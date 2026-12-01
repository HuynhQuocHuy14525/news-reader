import AsyncStorage from '@react-native-async-storage/async-storage'
import { useQuery } from '@tanstack/react-query'

import { queryClient } from '@/services/query-client'

// Từ khóa tìm gần đây, lưu ngay trên máy (giống Lịch sử đọc), không cần đăng nhập
const STORAGE_KEY = 'news-reader:recent-searches'
const MAX_ITEMS = 5
const recentKey = ['recent-searches'] as const

async function loadRecent(): Promise<string[]> {
  try {
    const saved: unknown = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? '[]')
    return Array.isArray(saved) ? saved.filter((s): s is string => typeof s === 'string') : []
  } catch {
    return []
  }
}

async function saveRecent(items: string[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  queryClient.setQueryData(recentKey, items)
}

/** Thêm từ khóa lên đầu (đã có thì đưa lên đầu, không phân biệt hoa thường), giữ 5 từ mới nhất */
export async function addRecentSearch(keyword: string) {
  const text = keyword.trim()
  if (text.length < 2) return
  const items = await loadRecent()
  const others = items.filter((s) => s.toLowerCase() !== text.toLowerCase())
  await saveRecent([text, ...others].slice(0, MAX_ITEMS))
}

export function clearRecentSearches() {
  return saveRecent([])
}

export function useRecentSearches() {
  return useQuery({ queryKey: recentKey, queryFn: loadRecent, staleTime: Infinity })
}
