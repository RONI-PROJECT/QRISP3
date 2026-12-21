<!-- components/SiteLogo.vue — logo anti-crash: custom upload → logo lama yang terakhir berhasil → logo bawaan.
     Kalau upload baru rusak/404, header tidak pernah kosong: otomatis mundur ke logo sebelumnya. -->
<template>
  <img
    v-if="src"
    :key="src"
    :src="src"
    :alt="alt || siteName || 'G2CSPAY'"
    :class="$attrs.class"
    data-logo
    width="120" height="30"
    decoding="async"
    fetchpriority="high"
    @error="onError"
    @load="onLoad"
  />
  <span v-else class="logo-ph" aria-hidden="true"></span>
</template>

<script setup lang="ts">
defineProps<{ alt?: string }>()
// BRAND_V dinaikkan tiap logo bawaan berubah -> cache browser lama otomatis dibuang
const BRAND_V = 8
const { logoUrl, siteName, loaded } = useSiteSettings()

const LAST_GOOD_KEY = 'logo_last_good_v1'
const failedIdx = ref(0)

watch(logoUrl, () => { failedIdx.value = 0 })

/* Rantai kandidat: 1) logo custom yang sedang aktif, 2) logo terakhir yang pernah
   berhasil tampil (disimpan saat onLoad), 3) logo bawaan /logo.svg. */
const candidates = computed<string[]>(() => {
  const list: string[] = []
  if (logoUrl.value) list.push(logoUrl.value)
  try { const lg = localStorage.getItem(LAST_GOOD_KEY); if (lg) list.push(lg) } catch {}
  list.push(`/logo.svg?v=${BRAND_V}`)
  return list
})

const src = computed(() => {
  const c = candidates.value
  if (failedIdx.value >= c.length) return ''
  return c[failedIdx.value]
})

function onError() {
  // mundur ke kandidat berikutnya; tidak pernah tersangkut di logo yang rusak
  if (failedIdx.value < candidates.value.length - 1) failedIdx.value++
  else failedIdx.value = candidates.value.length // semua gagal → placeholder
}

function onLoad() {
  const cur = src.value
  if (!cur || !import.meta.client) return
  // catat logo yang benar-benar berhasil dirender — dipakai kalau upload berikutnya rusak
  if (cur === logoUrl.value) {
    try { localStorage.setItem(LAST_GOOD_KEY, cur) } catch {}
  }
}
</script>

<style scoped>
.logo-ph { display: block; width: 120px; height: var(--logo-h, 30px); }
img { height: var(--logo-h, 30px); width: auto; display: block; max-width: 240px; object-fit: contain; image-rendering: auto; }
</style>
