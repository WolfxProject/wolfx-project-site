<script setup lang="ts">
interface NavigationItem {
  label: string
  to: string
}

defineProps<{
  navigation: NavigationItem[]
}>()

const { tr } = useSiteContext()
const route = useRoute()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const expanded = ref(false)

function open() {
  dialog.value!.showModal()
  expanded.value = true
}

function onClose() {
  expanded.value = false
  trigger.value?.focus()
}

watch(() => route.path, () => dialog.value?.close())
</script>

<template>
  <button
    ref="trigger"
    class="icon-button mobile-menu-button"
    type="button"
    :aria-label="tr('nav.menu')"
    :title="tr('nav.menu')"
    :disabled="!dialog"
    :aria-expanded="expanded"
    aria-controls="mobile-navigation"
    @click="open"
  >
    <UIcon name="i-lucide-menu" />
  </button>
  <dialog
    id="mobile-navigation"
    ref="dialog"
    class="mobile-navigation"
    :aria-label="tr('nav.menu')"
    @click.self="dialog?.close()"
    @close="onClose"
  >
    <div class="mobile-navigation__panel">
      <div class="mobile-navigation__header">
        <strong>Wolfx Project</strong>
        <button
          class="icon-button"
          type="button"
          autofocus
          :aria-label="tr('nav.closeMenu')"
          :title="tr('nav.closeMenu')"
          @click="dialog?.close()"
        >
          <UIcon name="i-lucide-x" />
        </button>
      </div>
      <nav :aria-label="tr('nav.menu')">
        <NuxtLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          @click="dialog?.close()"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink
          to="https://github.com/WolfxProject"
          external
          target="_blank"
          rel="noopener noreferrer"
          @click="dialog?.close()"
        >
          {{ tr('nav.github') }}
          <UIcon name="i-lucide-arrow-up-right" />
        </NuxtLink>
      </nav>
    </div>
  </dialog>
</template>
