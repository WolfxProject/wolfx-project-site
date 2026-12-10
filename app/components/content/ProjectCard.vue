<script setup lang="ts">
const props = defineProps<{
  title: string
  href: string
  action: string
  image?: string
  icon?: string
  iconImage?: string
  subtitle?: string
  sourceHref?: string
  sourceLabel?: string
}>()

const external = computed(() => /^https?:\/\//.test(props.href))
</script>

<template>
  <article class="project-card">
    <div
      v-if="image"
      class="project-card__image"
    >
      <img
        :src="image"
        alt=""
        loading="lazy"
      >
    </div>
    <div
      v-else
      class="project-card__icon"
      aria-hidden="true"
    >
      <img
        v-if="iconImage"
        :src="iconImage"
        alt=""
        width="48"
        height="48"
        loading="lazy"
      >
      <UIcon
        v-else
        :name="icon ?? 'i-lucide-box'"
      />
    </div>
    <div class="project-card__body">
      <h3 class="project-card__title">
        {{ title }}
      </h3>
      <p
        v-if="subtitle"
        class="project-card__subtitle"
      >
        {{ subtitle }}
      </p>
      <div class="project-card__description">
        <slot />
      </div>
      <div class="project-card__actions">
        <NuxtLink
          :to="href"
          :external="external"
          :target="external ? '_blank' : undefined"
          :rel="external ? 'noopener noreferrer' : undefined"
          :aria-label="sourceHref ? `${action} · ${title}` : undefined"
        >
          {{ action }}
          <UIcon
            :name="external ? 'i-lucide-arrow-up-right' : 'i-lucide-arrow-right'"
            aria-hidden="true"
          />
        </NuxtLink>
        <a
          v-if="sourceHref"
          :href="sourceHref"
          :aria-label="`${sourceLabel} · ${title}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ sourceLabel }}
          <UIcon
            name="i-lucide-arrow-up-right"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  </article>
</template>
