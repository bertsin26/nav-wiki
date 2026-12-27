<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  useVueTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  FlexRender,
  type ColumnDef,
  type SortingState
} from '@tanstack/vue-table'

export interface SmartColumn {
  key: string
  label: string
  mono?: boolean
}

const props = defineProps<{
  columns: SmartColumn[]
  rows: Record<string, string>[]
  categoryKey?: string
  placeholder?: string
  title?: string
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))

const query = ref('')
const activeCategory = ref('')
const sorting = ref<SortingState>([])

const categories = computed(() => {
  if (!props.categoryKey) return []
  const set = new Set<string>()
  for (const row of props.rows) {
    const val = row[props.categoryKey]
    if (val) set.add(val)
  }
  return Array.from(set)
})

const filteredByCategory = computed(() => {
  if (!props.categoryKey || !activeCategory.value) return props.rows
  return props.rows.filter((r) => r[props.categoryKey!] === activeCategory.value)
})

const columnDefs = computed<ColumnDef<Record<string, string>>[]>(() =>
  props.columns.map((c) => ({
    id: c.key,
    accessorKey: c.key,
    header: c.label,
    meta: { mono: !!c.mono }
  }))
)

const table = useVueTable({
  get data() {
    return filteredByCategory.value
  },
  get columns() {
    return columnDefs.value
  },
  state: {
    get globalFilter() {
      return query.value
    },
    get sorting() {
      return sorting.value
    }
  },
  onGlobalFilterChange: (updater) => {
    query.value = typeof updater === 'function' ? updater(query.value) : String(updater ?? '')
  },
  onSortingChange: (updater) => {
    sorting.value = typeof updater === 'function' ? updater(sorting.value) : updater
  },
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel()
})

const rowCount = computed(() => table.getRowModel().rows.length)
</script>

<template>
  <div class="nw-table-wrap">
    <div class="nw-table-bar">
      <div class="nw-table-search">
        <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5L17 17" stroke-linecap="round"/></svg>
        <input
          v-model="query"
          type="search"
          :placeholder="placeholder || (isZh ? '输入关键词筛选（如 USB / 端口 / 地图）…' : 'Filter by keyword (e.g. USB, port, map)…')"
        />
      </div>
      <div class="nw-table-count">
        {{ isZh ? `${rowCount} 条结果` : `${rowCount} rows` }}
      </div>
    </div>

    <div v-if="categories.length" class="nw-table-pills">
      <button
        type="button"
        class="nw-pill"
        :class="{ 'is-active': activeCategory === '' }"
        @click="activeCategory = ''"
      >
        {{ isZh ? '全部' : 'All' }}
      </button>
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="nw-pill"
        :class="{ 'is-active': activeCategory === cat }"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="nw-table-scroll">
      <table class="nw-table">
        <thead>
          <tr v-for="hg in table.getHeaderGroups()" :key="hg.id">
            <th
              v-for="header in hg.headers"
              :key="header.id"
              class="nw-table__th"
              @click="header.column.getToggleSortingHandler()?.($event)"
            >
              <span>
                <FlexRender
                  :render="header.column.columnDef.header"
                  :props="header.getContext()"
                />
              </span>
              <span class="nw-table__sort">
                {{ header.column.getIsSorted() === 'asc' ? '↑' : header.column.getIsSorted() === 'desc' ? '↓' : '⇅' }}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in table.getRowModel().rows" :key="row.id">
            <td
              v-for="cell in row.getVisibleCells()"
              :key="cell.id"
              :class="{ 'is-mono': (cell.column.columnDef.meta as any)?.mono }"
            >
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
          <tr v-if="!rowCount">
            <td :colspan="columns.length" class="nw-table__empty">
              {{ isZh ? '没有匹配的条目，请清空关键词或切换分类。' : 'No matching rows. Clear the filter to see all entries.' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
