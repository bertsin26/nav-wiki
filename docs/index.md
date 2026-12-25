---
layout: page
title: Manifold Tech 导航算法WIKI
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'

onMounted(() => {
  const lang = (navigator.languages && navigator.languages[0]) || navigator.language || ''
  location.replace(withBase(/^zh/i.test(lang) ? '/zh/' : '/en/'))
})
</script>

<div class="lang-gate">

# Manifold Tech

导航算法WIKI / Navigation Algorithm Wiki

- [简体中文](/zh/)
- [English](/en/)

</div>
