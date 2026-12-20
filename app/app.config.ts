/**
 * 站点文案 —— 想改首页上的字，只改这个文件。
 * 组件里用 const { site } = useAppConfig() 读取。
 */
export default defineAppConfig({
  site: {
    name: 'Frankxyh\'s_Blog',

    /** 首页最上面那句话 */
    motto: '生活不顺，但明天会更好。',

    /** 顶部「现在」这一栏：正在做什么。换内容只改这里 */
    now: '在不断完善这个博客，顺手学一点新东西。',

    /** 可选：更新时间，留空则不显示 */
    nowUpdated: '',

    github:'https://github.com/yoruniubi',
  },

  /**
   * 首页把文章按分类分组，这里决定分组的先后顺序。
   *
   * 分类名 = `content/blogs/` 下面的文件夹名（改文件夹名就是改分类名）。
   * 没列在这里的分类会排在后面（按名字），直接放在 blogs/ 下的算「未分类」。
   */
  categories: ['学习笔记', '开发折腾', '生活随想'],
  uncategorized: '未分类',
  projects: {
    /** GitHub 用户名：仓库列表从 https://api.github.com/users/<user>/repos 拉 */
    user: 'yoruniubi',

    /** 眉标（小字） */
    eyebrow: '个人项目合集',

    /** 页面大标题 */
    title: '写过的东西，都摆在这里',

    /** 标题下面那段话 */
    intro: '从 Godot 小游戏到 Agent 工具、桌面软件、浏览器插件。能在线试的都给了链接，其余的都在仓库里。',

    /**
     * 置顶顺序（写仓库名）：列在这里的按这个顺序排前面，
     * 其余的自动按 star 数排。想调整顺序就改这一行。
     */
    featured: [
      'knowvori',
      'mo_yu_pai_xia',
      'Symbix',
      'Horiquest',
      'Soniflow',
      'OwnNeuro',
      'CardGenius',
      'Heart_Umbrella',
      'Video2MD',
    ],

    /** 不想在这个页面上出现的仓库（个人主页仓库、博客本体） */
    hidden: ['yoruniubi', 'yoruniubi.github.io'],

    /** fork 过来的仓库默认不显示，想看就改成 true */
    includeForks: false,
  },
})
