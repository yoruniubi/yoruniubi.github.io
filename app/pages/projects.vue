<script setup lang="ts">
import { Github } from 'lucide-vue-next'
import type { GhRepo, ProjectRepo, ProjectsPayload } from '~/utils/projects'
import { pickRepos } from '~/utils/projects'

const appConfig = useAppConfig()
const copy = computed(() => appConfig.projects ?? {})
const githubUrl = computed(() => appConfig.site?.github || 'https://github.com/yoruniubi')

useSeoMeta({
  title: computed(() => copy.value.eyebrow || '个人项目合集'),
  description: computed(() => copy.value.intro || ''),
})

/**
 * 仓库列表是构建时生成的静态 JSON（server/api/projects.json.get.ts）。
 * 预渲染时抓到什么就写进 HTML，所以首屏不用等接口。
 */
const { data } = await useFetch<ProjectsPayload>('/api/projects.json', {
  default: () => ({ ok: false, user: '', updatedAt: '', total: 0, repos: [] }) as ProjectsPayload,
})

const repos = ref<ProjectRepo[]>(data.value?.repos ?? [])
const tried = ref(Boolean(data.value?.ok))

/**
 * 构建时没抓到（本地没网 / GitHub 限流）→ 浏览器里再试一次。
 * 两次都空的话页面会退化成「去 GitHub 看」，不会白屏。
 */
onMounted(async () => {
  if (repos.value.length) return

  try {
    const user = copy.value.user || 'yoruniubi'
    const raw = await $fetch<GhRepo[]>(`https://api.github.com/users/${user}/repos`, {
      query: { per_page: 100, sort: 'pushed' },
      headers: { Accept: 'application/vnd.github+json' },
    })
    repos.value = pickRepos(raw, copy.value)
  }
  catch {
    repos.value = []
  }
  finally {
    tried.value = true
  }
})

const totalStars = computed(() => repos.value.reduce((sum, repo) => sum + repo.stars, 0))
</script>

<template>
  <div>
    <!-- 眉标 + 大标题 + 导语：跟首页刊头、文章页同一个顺序 -->
    <section class="mt-10 sm:mt-16">
      <p class="label label-caps">
        {{ copy.eyebrow || '个人项目合集' }}
      </p>

      <h1 class="mt-8 max-w-[22ch] font-display text-display font-semibold tracking-tight">
        {{ copy.title || '写过的东西，都摆在这里' }}
      </h1>

      <p v-if="copy.intro" class="mt-6 max-w-[46ch] text-body text-muted">
        {{ copy.intro }}
      </p>
    </section>

    <!-- 一条稿纸线，线上左边是真实数字，右边是 GitHub 入口 -->
    <section class="mt-12 border-t border-rule pt-5 sm:mt-14">
      <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 label label-wide">
          <span v-if="repos.length">{{ repos.length }} 个仓库</span>
          <span v-if="totalStars">{{ totalStars }} 个 star</span>
          <span v-if="copy.user">github.com/{{ copy.user }}</span>
        </div>

        <a
          :href="githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="back-link"
        >
          <Github :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span>全部仓库</span>
        </a>
      </div>
    </section>

    <!-- 卡片网格：跟首页文章列表同一套列宽和间距 -->
    <section v-if="repos.length" class="mt-10 grid gap-4 sm:grid-cols-2">
      <ProjectCard v-for="repo in repos" :key="repo.name" :repo="repo" />
    </section>

    <p v-else-if="!tried" class="mt-10 text-body text-muted">
      正在从 GitHub 取仓库列表…
    </p>

    <p
      v-else
      class="mt-10 rounded-md border border-dashed border-rule px-6 py-16 text-center text-body text-muted"
    >
      暂时没拿到仓库列表（GitHub 接口没响应）。
      <a
        :href="githubUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="text-foreground underline decoration-marker underline-offset-4"
      >直接去 GitHub 看</a>
    </p>
  </div>
</template>
