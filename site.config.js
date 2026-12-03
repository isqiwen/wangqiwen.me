/**
 * Central place for site- and author-specific information.
 */
const siteConfig = {
  site: {
    language: "en",
    name: "Qiwen Wang",
    title: "Qiwen Wang's Blog",
    domain: "wangqiwen.me",
    url: "https://wangqiwen.me",
    description:
      "Essays and engineering notebooks by Qiwen Wang on quantitative research, trading systems, heterogeneous computing, and modern C++.",
  },
  author: {
    name: "Qiwen Wang",
    tagline: "Quantitative systems & heterogeneous computing engineer.",
    location: "Shanghai, China",
    email: "isqiwen@gmail.com",
    images: {
      avatar: "/images/avatar.png",
      avatarMuted: "/images/avatar-muted.png",
    },
  },
  social: {
    primary: {
      label: "X",
      handle: "QiWenWang1",
      url: "https://twitter.com/QiWenWang1",
    },
    github: {
      label: "GitHub",
      url: "https://github.com/isqiwen/wangqiwen.me",
    },
  },
  project: {
    sourceUrl: "https://github.com/isqiwen/wangqiwen.me",
  },
  navigation: {
    headerLinks: [
      {
        href: "/series",
        label: "Series",
      },
      {
        href: "/topics",
        label: "Topics",
      },
      {
        href: "/about",
        label: "About",
      },
    ],
    followLabel: "Follow",
  },
  feed: {
    subtitle: "Essays",
  },
  footer: {
    sourceLabel: "Source",
    rssLabel: "RSS",
    icpRegistration: {
      label: "蜀ICP备2026050765号",
      url: "https://beian.miit.gov.cn/",
    },
  },
  about: {
    title: "About",
    description:
      "Quantitative research, trading systems, heterogeneous computing, and AI runtime engineering.",
    leadItalic: "Verifiable systems",
    intro: [
      "Building quantitative research infrastructure and heterogeneous AI runtimes in modern C++20 and Python. Focused on first-principles measurement, deterministic execution, and systems whose behavior can be checked end to end.",
      "Based in Shanghai, China. This site is a quiet Git-backed archive for long-form engineering studies across trading systems, GPU/NPU runtimes, and numerical computing.",
    ],
    projects: [
      {
        title: "Asterion Terminal",
        description:
          "Personal C++20 and Python futures research, immutable PIT data warehouse, and deterministic execution stack.",
      },
      {
        title: "Hetero Runtime Lab",
        description:
          "Layered C++20 AI runtime across CPU, CUDA, and simulated NPU backends with Roofline and trace tooling.",
      },
      {
        title: "wangqiwen.me",
        href: "https://github.com/isqiwen/wangqiwen.me",
        description:
          "Git-backed MDX notebook with math, interactive charts, and diffs.",
        external: true,
      },
    ],
    now: [
      "Working at the intersection of two performance-critical domains: personal futures research and execution infrastructure (point-in-time data warehouses, unified backtest-to-live engines, deterministic risk controls) and heterogeneous AI runtimes (layered HALs, memory planning, async scheduling, and hardware simulation).",
      "Writing technical studies grounded in reproducible benchmarks, Roofline analysis, and empirical validation—preferring",
      "Simple, inspectable implementations that survive real constraints over clever abstractions—whether verifying numerical accuracy across CPU and CUDA backends or reconciling live fills against backtests.",
    ],
    nowItalic: "measured evidence over intuition.",
  },
  opengraph: {
    profileHighlights: [
      "Quantitative research & trading systems",
      "Heterogeneous computing & AI runtimes",
      "Modern C++20 · Shanghai, China",
    ],
  },
};

module.exports = siteConfig;
module.exports.siteConfig = siteConfig;
