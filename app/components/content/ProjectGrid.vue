<script setup lang="ts">
defineProps<{
  title?: string
  headingId?: string
  layout?: 'services' | 'catalog'
}>()
</script>

<template>
  <component
    :is="title ? 'section' : 'div'"
    class="project-grid site-container"
    :class="layout && `project-grid--${layout}`"
    :aria-labelledby="headingId"
  >
    <header
      v-if="title"
      class="project-grid__header"
    >
      <h2 :id="headingId">
        {{ title }}
      </h2>
      <slot name="header-link" />
    </header>
    <slot />
  </component>
</template>
