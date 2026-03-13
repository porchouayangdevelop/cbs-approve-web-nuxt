// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "latest",
  devtools: { enabled: false },
  ssr: false,

  imports: {
    autoImport: true,
  },

  $production: {
    routeRules: {
      "/**": { isr: true },
    },
  },
  // $development: {},
  // $env: {},

  app: {
    head: {
      titleTemplate: "CBS Approve Web- %s",
      link: [
        {
          rel: "icon",
          href: "/images.jpg",
        },
      ],
    },
  },

  // Add router configuration
  router: {},

  routeRules: {
    "/external-api/**": {
      proxy: "https://api.t3pwa.com/**",
    },
  },

  experimental: {
    payloadExtraction: false,
  },
  devServer: {
    port: 5000,
  },

  runtimeConfig: {
    resendApiKey: process.env.NUXT_RESEND_API_KEY,
    public: {
      auth_url: "",
      api_url: "",
      branch_url: "",
      user_base_url: "",
      login: "",
      logout: "",
      refresh_token: "",
      check_token: "",
      role_list: "",
      get_users: "",
      delete_user: "",
      edit_user: "",
      webTitle: "",
      webDescription: "",
      ogImage: "",
      ogType: "website",
      ogUrl: "",
      resend_api_key: "",
    },
  },
  plugins: [
    "~/plugins/axios.ts",
    "~/plugins/error-handler.ts",
    "~/plugins/network-error.ts",
    "~/plugins/auth-init.ts",
    "~/plugins/token-monitoring.client.ts",
    "~/plugins/loading-screen.client.ts",
    "~/plugins/axios-loading.client.ts",
    "~/plugins/spinner.ts",
  ],
  modules: [
    // '@nuxt/content',
    "@nuxt/fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxt/scripts",
    "@nuxt/test-utils",
    "@nuxt/ui",
    "@pinia/nuxt",
    "@vueuse/nuxt", // '@nuxtjs/i18n',
    "nuxt-swiper",
    "nuxt-lucide-icons",
    "@nuxtjs/color-mode",
    "@nuxtjs/google-fonts", // '@planship/nuxt',
    "@nuxt/a11y",
    // "@nuxtjs/i18n",
    "vue3-carousel-nuxt", // "@t3headless/nuxt-typo3",
    "@nuxt/hints",
    "dayjs-nuxt",
    "nuxt-anime",
    "nuxt-booster",
    "nuxt-calendly",
    "nuxt-headlessui",
    "nuxt-processor",
    "nuxt-ssr-api-logger",
    "vue3-carousel-nuxt",
    "workflow/nuxt",
    "nuxt-ssr-lit",
    "nuxt-charts",
    "nuxt-resend",
  ],
  lucide: {
    namePrefix: "Icon",
  },
  css: ["~/assets/css/main.css", "~/assets/css/google-fonts.css"],
  colorMode: {
    classSuffix: "",
  },

  // i18n: {
  //   locales: [
  //     {
  //       code: "la",
  //       name: "Lao",
  //     },
  //     {
  //       code: "en",
  //       name: "English",
  //     },
  //   ],
  // },

  booster: {
    detection: {
      performance: true,
      browserSupport: true,
    },

    performanceMetrics: {
      device: {
        hardwareConcurrency: { min: 2, max: 48 },
        deviceMemory: { min: 2 },
      },
      timing: {
        fcp: 800,
        dcl: 1200,
      },
    },

    // targetFormats: ["webp", "avif", "jpg | jpeg | png | gif"],

    lazyOffset: {
      component: "0%",
      asset: "0%",
    },

    optimizeSSR: {
      cleanPrefetches: true,
      cleanPreloads: true,
      inlineStyles: true,
    },
  },

  image: {
    screens: {
      default: 320,
      xxs: 480,
      xs: 576,
      sm: 768,
      md: 996,
      lg: 1200,
      xl: 1367,
      xxl: 1600,
      "4k": 1921,
    },

    domains: ["img.youtube.com", "i.vimeocdn.com"],

    alias: {
      youtube: "https://img.youtube.com",
      vimeo: "https://i.vimeocdn.com",
    },
  },

  a11y: {
    // Enable/disable the module (default: true in dev mode)
    enabled: true,

    // Auto-highlight all violations when detected
    defaultHighlight: false,

    // Log violations to browser console
    logIssues: true,

    // Configure axe-core
    axe: {
      // axe-core configuration options
      options: {},

      // axe-core run options
      runOptions: {},
    },
  },

  fonts: {
    defaults: {
      weights: [400],
      styles: ["normal", "italic"],
      subsets: [],
    },
  },

  googleFonts: {
    download: false,
    base64: true,
    outputDir: "app/assets",
    overwriting: true,
    inject: false,
    preload: true,
    stylePath: "/assets/css/google-fonts.css",
    fontsDir: "/assets/fonts",
    fontsPath: "fonts",
    families: {
      Roboto: true,
      "Noto Sans Lao": {
        wght: "100..400",
        regular: "400",
      },
      Ubuntu: true,
    },
  },

  ui: {
    theme: {
      colors: [
        "primary",
        "secondary",
        "tertiary",
        "info",
        "success",
        "warning",
        "error",
      ],
    },
  },

  vite: {
    optimizeDeps: {
      include: [],
    },
    ssr: {
      noExternal: [],
    },
  },
  nitro: {
    experimental: {
      wasm: true,
    },
    // preset: "node-server",
  },
  alias: {},
});
