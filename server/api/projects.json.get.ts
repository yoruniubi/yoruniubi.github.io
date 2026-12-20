/**
 * 构建时抓一次 GitHub 仓库列表，生成静态的 /api/projects.json。
 *
 * `nuxt generate` 会预渲染这个路由（见 nuxt.config.ts 的 prerender.routes），
 * 产物里就是一个普通 JSON 文件 —— GitHub Pages 上没有任何服务端逻辑。
 *
 * 抓失败（没网 / 被限流）不抛错：返回 ok: false，页面会在浏览器里再试一次，
 * 两次都空就退化成「去 GitHub 看」，构建不会因为 GitHub 抽风而挂掉。
 */
import type { GhRepo, ProjectsConfig, ProjectsPayload } from '../../app/utils/projects'
import { pickRepos } from '../../app/utils/projects'

export default defineEventHandler(async (event) => {
  const appConfig = useAppConfig(event)
  const config = (appConfig.projects ?? {}) as ProjectsConfig
  const user = config.user || 'yoruniubi'

  // GitHub 要求 token 的时候要带 Accept，UA 也建议写一下
  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'frankxyh-blog-generate',
  }

  try {
    const repos = await $fetch<GhRepo[]>('https://api.github.com/users/' + user + '/repos', {
      query: { per_page: 100, sort: 'pushed' },
      headers,
    })

    const picked = pickRepos(repos, config)

    return {
      ok: true,
      user,
      updatedAt: new Date().toISOString(),
      total: picked.length,
      repos: picked,
    } satisfies ProjectsPayload
  }
  catch (error) {
    console.warn('[projects.json] GitHub 抓取失败，页面会回退到浏览器端再试一次：', String(error))

    return {
      ok: false,
      user,
      updatedAt: '',
      total: 0,
      repos: [],
    } satisfies ProjectsPayload
  }
})
