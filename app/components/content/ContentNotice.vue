<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <aside class="content-notice site-container">
    <UIcon name="i-lucide-circle-alert" />
    <div>
      <strong>{{ title }}</strong>
      <slot />
    </div>
  </aside>
</template>
