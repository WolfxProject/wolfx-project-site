<script setup lang="ts">
import { wolfxMc } from '~~/data/wolfxmc'

const { sitePath, tr } = useSiteContext()
const status = useMinecraftStatus()

defineProps<{
  title: string
  copyLabel: string
  rulesLabel: string
  joinLabel: string
  minecraftLabel: string
  coreLabel: string
  versionLabel: string
  sinceLabel: string
}>()

const statusLabels = {
  online: 'mc.statusOnline',
  offline: 'mc.statusOffline',
  unknown: 'mc.statusUnknown',
  loading: 'mc.statusLoading',
} as const
</script>

<template>
  <section class="mc-hero">
    <div
      class="mc-hero__terrain"
      aria-hidden="true"
    >
      <span
        v-for="index in 16"
        :key="index"
      />
    </div>
    <div class="site-container mc-hero__inner">
      <div class="mc-hero__content">
        <h1>{{ title }}</h1>
        <div class="mc-hero__description">
          <slot />
        </div>
        <div class="mc-hero__actions">
          <div class="mc-server-access">
            <div class="mc-server-chip">
              <code>{{ wolfxMc.serverAddress }}</code>
              <CopyButton
                :value="wolfxMc.serverAddress"
                :aria-label="copyLabel"
              />
            </div>
            <div
              class="mc-server-status"
              :data-state="status.state"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              <span
                class="mc-server-status__indicator"
                aria-hidden="true"
              />
              <span>{{ tr(statusLabels[status.state]) }}</span>
              <span
                v-if="status.state === 'online'"
                class="mc-server-status__players"
              >{{ tr('mc.playersOnline', { count: status.players }) }}</span>
            </div>
            <p class="static-status">
              {{ tr('mc.statusRequiresScript') }}
            </p>
          </div>
          <UButton
            :to="sitePath('/mc/join')"
            size="xl"
            trailing-icon="i-lucide-arrow-right"
          >
            {{ joinLabel }}
          </UButton>
          <UButton
            :to="sitePath('/mc/rules')"
            size="xl"
            color="neutral"
            variant="outline"
          >
            {{ rulesLabel }}
          </UButton>
          <UButton
            :to="wolfxMc.links.minecraft"
            target="_blank"
            rel="noopener noreferrer"
            size="xl"
            color="neutral"
            variant="ghost"
          >
            {{ minecraftLabel }}
          </UButton>
        </div>
      </div>
      <dl class="mc-hero__facts">
        <div>
          <dt>{{ coreLabel }}</dt>
          <dd>{{ wolfxMc.currentCoreVersion }}</dd>
        </div>
        <div>
          <dt>{{ versionLabel }}</dt>
          <dd>{{ wolfxMc.supportedVersion }}</dd>
        </div>
        <div>
          <dt>{{ sinceLabel }}</dt>
          <dd><time :datetime="wolfxMc.openedOn">2019 / 05 / 18</time></dd>
        </div>
      </dl>
    </div>
  </section>
</template>
