<script setup lang="ts">
import * as z from 'zod/mini'

const { locale, t } = useI18n()
const responseSchema = z.object({
  client_counts: z.pipe(
    z.union([z.number(), z.string().check(z.trim(), z.minLength(1))]),
    z.coerce.number<string | number>().check(z.int(), z.nonnegative()),
  ),
  update_at: z.string().check(z.trim(), z.minLength(1)),
})
const { data, status, refresh: refreshStatus } = useFetch('https://api.wolfx.jp/ws_clients.json', {
  server: false,
  timeout: 10_000,
  cache: 'no-store',
  retry: 0,
  dedupe: 'defer',
  transform: response => responseSchema.parse(response),
})
const loading = computed(() => status.value === 'idle' || status.value === 'pending')
const chartGroups = [
  {
    title: 'apiStatus.nginxRequests',
    charts: [
      { period: 'apiStatus.daily', url: 'https://api.wolfx.jp/status/nginx_request-day.png' },
      { period: 'apiStatus.weekly', url: 'https://api.wolfx.jp/status/nginx_request-week.png' },
    ],
  },
  {
    title: 'apiStatus.networkTraffic',
    charts: [
      { period: 'apiStatus.daily', url: 'https://api.wolfx.jp/status/if_eth0-day.png' },
      { period: 'apiStatus.weekly', url: 'https://api.wolfx.jp/status/if_eth0-week.png' },
    ],
  },
] as const
const timestamp = ref<number>()
const charts = ref<Record<string, 'loaded' | 'error'>>({})

onMounted(() => {
  timestamp.value = Date.now()
})

function refresh() {
  timestamp.value = Date.now()
  charts.value = {}
  void refreshStatus()
}
</script>

<template>
  <section
    class="api-status-panel"
    :aria-label="t('apiStatus.title')"
  >
    <p class="static-status">
      {{ t('apiStatus.requiresScript') }}
    </p>
    <div class="api-status-panel__summary">
      <div class="api-status-panel__metric">
        <p class="api-status-panel__label">
          {{ t('apiStatus.activeClients') }}
        </p>
        <p
          class="api-status-panel__value"
          :class="{ 'api-status-panel__value--error': status === 'error' }"
          aria-live="polite"
        >
          <span v-if="status === 'success' && data">{{ data.client_counts.toLocaleString(locale) }}</span>
          <span v-else-if="status === 'error'">{{ t('apiStatus.statusError') }}</span>
          <span v-else>{{ t('apiStatus.loading') }}</span>
        </p>
      </div>

      <div class="api-status-panel__meta">
        <p v-if="status === 'success' && data">
          <span>{{ t('apiStatus.updatedAt') }}</span>
          <strong>{{ data.update_at }}</strong>
        </p>
        <button
          type="button"
          class="api-status-panel__refresh"
          :disabled="loading"
          @click="refresh"
        >
          {{ loading ? t('apiStatus.refreshing') : t('apiStatus.refresh') }}
        </button>
      </div>
    </div>

    <div class="api-status-panel__groups">
      <section
        v-for="group in chartGroups"
        :key="group.title"
        class="api-status-panel__group"
      >
        <h3>{{ t(group.title) }}</h3>
        <figure
          v-for="chart in group.charts"
          :key="chart.url"
          class="api-status-panel__chart"
        >
          <figcaption>{{ t(chart.period) }}</figcaption>
          <div class="api-status-panel__chart-frame">
            <img
              v-if="timestamp && charts[chart.url] !== 'error'"
              :src="`${chart.url}?ts=${timestamp}`"
              :alt="`${t(group.title)} — ${t(chart.period)}`"
              loading="lazy"
              decoding="async"
              @load="charts[chart.url] = 'loaded'"
              @error="charts[chart.url] = 'error'"
            >
            <p
              v-if="charts[chart.url] === 'error'"
              class="api-status-panel__chart-state api-status-panel__chart-state--error"
              role="status"
              aria-live="polite"
            >
              {{ t('apiStatus.chartError') }}
            </p>
            <p
              v-else-if="!charts[chart.url]"
              class="api-status-panel__chart-state"
              role="status"
            >
              {{ t('apiStatus.loading') }}
            </p>
          </div>
        </figure>
      </section>
    </div>
  </section>
</template>

<style scoped>
.api-status-panel {
  width: 100%;
  margin: 1.5rem 0 3rem;
  overflow: hidden;
  border: 1px solid var(--wolfx-line);
  border-radius: 1rem;
  background: var(--wolfx-surface);
  box-shadow: var(--wolfx-shadow);
}

.api-status-panel__summary {
  padding: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  border-bottom: 1px solid var(--wolfx-line);
  background: linear-gradient(135deg, var(--wolfx-accent-soft), var(--wolfx-surface) 68%);
}

.api-status-panel__metric {
  min-width: 0;
}

.api-status-panel__label,
.api-status-panel__value,
.api-status-panel__meta p,
.api-status-panel__chart-state {
  margin: 0;
}

.api-status-panel__label {
  color: var(--wolfx-muted) !important;
  font-size: .78rem;
  font-weight: 700;
  letter-spacing: .035em;
}

.api-status-panel__value {
  min-height: 2.3rem;
  color: var(--wolfx-text) !important;
  font-size: 1.75rem;
  font-weight: 760;
  line-height: 1.25;
}

.api-status-panel__value--error {
  color: var(--wolfx-danger) !important;
  font-size: .95rem;
}

.api-status-panel__meta {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
}

.api-status-panel__meta p {
  min-width: 0;
  display: flex;
  flex-direction: column;
  color: var(--wolfx-muted) !important;
  font-size: .75rem;
  text-align: right;
}

.api-status-panel__meta strong {
  overflow-wrap: anywhere;
  color: var(--wolfx-text);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: .78rem;
  font-weight: 600;
}

.api-status-panel__refresh {
  min-height: 2.45rem;
  padding: .45rem .8rem;
  flex: 0 0 auto;
  border: 1px solid var(--wolfx-line-strong);
  border-radius: .6rem;
  background: var(--wolfx-surface);
  color: var(--wolfx-accent-strong);
  cursor: pointer;
  font-size: .82rem;
  font-weight: 700;
}

.api-status-panel__refresh:hover:not(:disabled) {
  border-color: var(--wolfx-accent);
  background: var(--wolfx-accent-soft);
}

.api-status-panel__refresh:disabled {
  cursor: wait;
  opacity: .65;
}

.api-status-panel__groups {
  padding: 1.25rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.api-status-panel__group {
  min-width: 0;
}

.api-status-panel__group h3 {
  margin: 0 0 .8rem;
  color: var(--wolfx-text);
  font-size: 1rem;
}

.api-status-panel__chart {
  margin: 0 0 .9rem;
  overflow: hidden;
  border: 1px solid var(--wolfx-line);
  border-radius: .75rem;
  background: var(--wolfx-surface-raised);
}

.api-status-panel__chart:last-child {
  margin-bottom: 0;
}

.api-status-panel__chart figcaption {
  padding: .55rem .75rem;
  border-bottom: 1px solid var(--wolfx-line);
  color: var(--wolfx-muted);
  font-size: .75rem;
  font-weight: 700;
}

.api-status-panel__chart-frame {
  position: relative;
  aspect-ratio: 16 / 9;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: color-mix(in srgb, var(--wolfx-bg) 65%, var(--wolfx-surface));
}

.api-status-panel__chart img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
}

.api-status-panel__chart-state {
  padding: 1rem;
  color: var(--wolfx-muted) !important;
  font-size: .8rem;
  text-align: center;
}

.api-status-panel__chart-state--error {
  color: var(--wolfx-danger) !important;
}

@media (max-width: 720px) {
  .api-status-panel__summary,
  .api-status-panel__meta {
    align-items: flex-start;
    flex-direction: column;
  }

  .api-status-panel__meta {
    width: 100%;
    gap: .75rem;
  }

  .api-status-panel__meta p {
    text-align: left;
  }

  .api-status-panel__groups {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 420px) {
  .api-status-panel__summary,
  .api-status-panel__groups {
    padding: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .api-status-panel *,
  .api-status-panel *::before,
  .api-status-panel *::after {
    transition: none !important;
  }
}
@media (scripting: none) {
  .api-status-panel__summary,
  .api-status-panel__groups { display: none; }
}
</style>
