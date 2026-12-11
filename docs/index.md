---
layout: page
title: Manifold Tech · 算法复现与适配记录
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

算法复现与适配记录 / Algorithm Reproduction & Adaptation Notes

- [简体中文](/zh/)
- [English](/en/)

</div>
