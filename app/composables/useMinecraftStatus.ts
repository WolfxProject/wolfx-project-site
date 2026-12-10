import * as z from 'zod/mini'
import { wolfxMc } from '~~/data/wolfxmc'

type MinecraftStatus = { state: 'loading' | 'offline' | 'unknown' }
  | { state: 'online', players: number }

const refreshInterval = 5 * 60 * 1000
const responseSchema = z.object({
  status: z.literal('success'),
  online: z.boolean(),
  players: z.optional(z.object({ now: z.optional(z.int().check(z.nonnegative())) })),
})

function parseStatus(response: unknown): MinecraftStatus {
  const data = responseSchema.parse(response)
  if (!data.online)
    return { state: 'offline' }
  return data.players?.now === undefined ? { state: 'unknown' } : { state: 'online', players: data.players.now }
}

export function useMinecraftStatus() {
  const cache = useState<{ status: MinecraftStatus, nextCheck: number }>('minecraft-status', () => ({
    status: { state: 'loading' },
    nextCheck: 0,
  }))
  const { data, status, execute } = useFetch('https://mcapi.us/server/status', {
    query: { ip: wolfxMc.serverAddress },
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    server: false,
    immediate: false,
    retry: 0,
    timeout: 8000,
    dedupe: 'defer',
    transform: parseStatus,
  })

  let timer: ReturnType<typeof setTimeout>
  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(() => void execute(), Math.max(0, cache.value.nextCheck - Date.now()))
  }
  watch(status, (state) => {
    if (state !== 'success' && state !== 'error')
      return
    cache.value = { status: data.value ?? { state: 'unknown' }, nextCheck: Date.now() + refreshInterval }
    schedule()
  })
  onMounted(schedule)
  onBeforeUnmount(() => clearTimeout(timer))

  return computed(() => cache.value.status)
}
