<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue'
import { useData } from 'vitepress'
import 'vue-sonner/style.css'

const { isDark } = useData()
const mounted = ref(false)
const ToasterComp = shallowRef<any>(null)

onMounted(async () => {
  const mod = await import('vue-sonner')
  ToasterComp.value = mod.Toaster
  mounted.value = true
})
</script>

<template>
  <component
    :is="ToasterComp"
    v-if="mounted && ToasterComp"
    position="bottom-right"
    :theme="isDark ? 'dark' : 'light'"
    :rich-colors="true"
    :offset="20"
  />
</template>
