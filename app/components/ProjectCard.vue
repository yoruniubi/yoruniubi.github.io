<script setup lang="ts">
import { ArrowUpRight, ExternalLink, Github, Star } from 'lucide-vue-next'
import type { ProjectRepo } from '~/utils/projects'

const props = defineProps<{
  repo: ProjectRepo
}>()

/** 仓库主页地址：github.com/<user>/<name>，从 url 里取出来给「仓库」按钮用 */
const repoLabel = computed(() => props.repo.url.replace(/^https?:\/\/(www\.)?github\.com\//, ''))
</script>

<template>
  <article class="post-card project-card glass p-5">
    <div class="flex items-start justify-between gap-5">
      <!-- 标题就是仓库链接：整张卡片只有一个主链接，不会出现「点了不知道去哪」 -->
      <h2 class="min-w-0 font-display text-title font-semibold tracking-[-0.01em]">
        <a
          :href="repo.url"
          target="_blank"
          rel="noopener noreferrer"
          class="group inline-flex items-baseline gap-2 break-words"
        >
          <span class="mark-hover">{{ repo.name }}</span>
          <ArrowUpRight
            class="shrink-0 text-erased transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
            :size="16"
            :stroke-width="1.75"
            aria-hidden="true"
          />
        </a>
      </h2>

      <span v-if="repo.archived" class="label label-wide shrink-0">
        已归档
      </span>
    </div>

    <p v-if="repo.description" class="mt-3 line-clamp-3 text-body">
      {{ repo.description }}
    </p>

    <!-- 元信息：语言 / star / 最近提交。全用无彩色，语言不染色（全站只有一个强调色） -->
    <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 label label-wide">
      <span v-if="repo.language">{{ repo.language }}</span>
      <span v-if="repo.stars" class="inline-flex items-center gap-1">
        <Star :size="12" :stroke-width="1.75" aria-hidden="true" />
        {{ repo.stars }}
      </span>
      <span v-if="repo.pushedAt">{{ repo.pushedAt }}</span>
    </div>

    <!-- 底部动作行：仓库 + 有在线演示才显示第二个 -->
    <div class="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
      <a
        :href="repo.url"
        target="_blank"
        rel="noopener noreferrer"
        class="back-link"
      >
        <Github :size="14" :stroke-width="1.75" aria-hidden="true" />
        <span>{{ repoLabel }}</span>
      </a>

      <a
        v-if="repo.homepage"
        :href="repo.homepage"
        target="_blank"
        rel="noopener noreferrer"
        class="back-link"
      >
        <ExternalLink :size="14" :stroke-width="1.75" aria-hidden="true" />
        <span>在线看</span>
      </a>
    </div>
  </article>
</template>
