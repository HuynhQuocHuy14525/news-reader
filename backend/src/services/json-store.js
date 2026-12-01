import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import pg from 'pg'

// Có DATABASE_URL (trên Render): lưu vào Postgres, server khởi động lại hay deploy lại
// thì tài khoản và bài đã lưu vẫn còn. Gói miễn phí của Render xóa sạch file trên ổ đĩa
// mỗi lần server khởi động lại, nên không thể lưu bằng file ở đó.
// Không có DATABASE_URL (chạy ở máy mình): lưu vào file JSON trong backend/data/ như cũ.
const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data')
const DATABASE_URL = process.env.DATABASE_URL

/**
 * Địa chỉ nội bộ của Render (dpg-xxx-a, không có dấu chấm) không dùng SSL.
 * Địa chỉ bên ngoài (dpg-xxx-a.oregon-postgres.render.com) bắt buộc SSL.
 */
function needsSsl(url) {
  try {
    return new URL(url).hostname.includes('.')
  } catch {
    return false
  }
}

const pool = DATABASE_URL
  ? new pg.Pool({
      connectionString: DATABASE_URL,
      ssl: needsSsl(DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
      max: 5,
    })
  : null

// Một bảng duy nhất: mỗi kho (users, bookmarks) là một dòng, dữ liệu để nguyên dạng JSON
let tableReady = null
function ensureTable() {
  tableReady ??= pool
    .query('CREATE TABLE IF NOT EXISTS json_store (name TEXT PRIMARY KEY, data JSONB NOT NULL)')
    .catch((err) => {
      tableReady = null
      throw err
    })
  return tableReady
}

function fileStore(name, initial) {
  const file = path.join(DATA_DIR, `${name}.json`)

  async function read() {
    try {
      return JSON.parse(await readFile(file, 'utf8'))
    } catch (err) {
      if (err.code === 'ENOENT') return structuredClone(initial)
      throw err
    }
  }

  async function write(data) {
    await mkdir(DATA_DIR, { recursive: true })
    // Ghi ra file tạm rồi đổi tên, tránh hỏng file nếu server tắt giữa chừng
    await writeFile(`${file}.tmp`, JSON.stringify(data, null, 2))
    await rename(`${file}.tmp`, file)
  }

  return {
    read,
    async update(change) {
      const data = await read()
      const result = await change(data)
      await write(data)
      return result
    },
  }
}

function postgresStore(name, initial) {
  return {
    async read() {
      await ensureTable()
      const { rows } = await pool.query('SELECT data FROM json_store WHERE name = $1', [name])
      return rows.length ? rows[0].data : structuredClone(initial)
    },
    async update(change) {
      await ensureTable()
      const client = await pool.connect()
      try {
        await client.query('BEGIN')
        await client.query(
          'INSERT INTO json_store (name, data) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING',
          [name, JSON.stringify(initial)],
        )
        // FOR UPDATE: khóa dòng này tới khi ghi xong, 2 request cùng lúc không ghi đè nhau
        const { rows } = await client.query('SELECT data FROM json_store WHERE name = $1 FOR UPDATE', [name])
        const data = rows[0].data
        const result = await change(data)
        await client.query('UPDATE json_store SET data = $2 WHERE name = $1', [name, JSON.stringify(data)])
        await client.query('COMMIT')
        return result
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {})
        throw err
      } finally {
        client.release()
      }
    },
  }
}

/**
 * Tạo kho dữ liệu tên `name` (ví dụ 'users'), giá trị ban đầu `initial`.
 * read(): đọc dữ liệu. update(change): đọc, cho hàm `change` sửa trực tiếp rồi ghi lại,
 * trả về kết quả của `change`. Lỗi ném ra trong `change` thì không ghi gì.
 */
export function createJsonStore(name, initial) {
  const store = pool ? postgresStore(name, initial) : fileStore(name, initial)
  // Hàng đợi: các lần ghi chạy lần lượt để 2 request cùng lúc không ghi đè mất dữ liệu của nhau
  let queue = Promise.resolve()

  return {
    read: () => store.read(),
    update(change) {
      const task = queue.then(() => store.update(change))
      queue = task.catch(() => {})
      return task
    },
  }
}

if (pool) console.log('[store] lưu dữ liệu vào Postgres (DATABASE_URL)')
