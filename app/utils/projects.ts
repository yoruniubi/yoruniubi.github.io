/**
 * 项目合集页（/projects）的数据形状与整理逻辑。
 *
 * 数据来源是 GitHub 的公开接口：构建时由 server/api/projects.json.get.ts 抓一次，
 * 抓不到（没网 / 被限流）时页面会在浏览器里再试一次，两次都空就退化成「去 GitHub 看」。
 *
 * `pickRepos()` 服务端和浏览器端共用同一份过滤 + 排序规则，所以放在 app/utils 下自动引入。
 */

/** GitHub 接口返回的原始仓库（只列用得到的字段） */
export interface GhRepo {
  name: string
  description: string | null
  html_url: string
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  pushed_at: string
  topics?: string[]
  archived: boolean
  fork: boolean
}

/** 页面上一张卡片要用的字段 */
export interface ProjectRepo {
  name: string
  description: string
  url: string
  homepage: string
  language: string
  stars: number
  forks: number
  pushedAt: string
  topics: string[]
  archived: boolean
}

export interface ProjectsPayload {
  ok: boolean
  user: string
  updatedAt: string
  total: number
  repos: ProjectRepo[]
}

export interface ProjectsConfig {
  user?: string
  featured?: string[]
  hidden?: string[]
  includeForks?: boolean
}

/** `2026-12-20T09:00:00Z` → `2026.12.20`（跟文章卡片上的日期同一个写法） */
export function formatPushedAt(iso: string): string {
  return String(iso ?? '').slice(0, 10).replaceAll('-', '.')
}

/**
 * 过滤 + 排序：
 *   · fork 默认不要（`includeForks: true` 才留）
 *   · `hidden` 里的名字直接扔掉（个人主页仓库、博客本体这种）
 *   · 排序：`featured` 里列过的按列表顺序排前面 → 其余按 star 数 → 同 star 按最近提交
 */
export function pickRepos(
  repos: GhRepo[],
  options: ProjectsConfig = {},
): ProjectRepo[] {
  const hidden = new Set(options.hidden ?? [])
  const featured = options.featured ?? []

  const kept = repos.filter(repo =>
    !hidden.has(repo.name)
    && (options.includeForks || !repo.fork),
  )

  const rank = (repo: GhRepo) => {
    const at = featured.indexOf(repo.name)
    return at === -1 ? featured.length : at
  }

  return [...kept]
    .sort((a, b) =>
      rank(a) - rank(b)
      || b.stargazers_count - a.stargazers_count
      || String(b.pushed_at ?? '').localeCompare(String(a.pushed_at ?? '')),
    )
    .map(repo => ({
      name: repo.name,
      description: String(repo.description ?? '').trim(),
      url: repo.html_url,
      homepage: String(repo.homepage ?? '').trim(),
      language: String(repo.language ?? '').trim(),
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      pushedAt: formatPushedAt(repo.pushed_at),
      topics: (repo.topics ?? []).slice(0, 4),
      archived: Boolean(repo.archived),
    }))
}
