/*
 * @Author: FrankFungcode combeebe@gmail.com
 * @Date: 2025-12-01 14:58:26
 * @LastEditors: FrankFungcode combeebe@gmail.com
 * @LastEditTime: 2025-12-01 19:29:13
 * @FilePath: \document-system\docs\.vitepress\config.mjs
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { defineConfig } from "vitepress";
import config from "../../config/index.js";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: "zh",
  title: "Frank's Document System",
  description: "更好的记录灵感，第二大脑",
  outDir: "../dist",
  head: [
    ["link", { rel: "icon", href: "/icon.png" }], // 路径相对于 public
  ],
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: "/icon.png",
    nav: config.navbar,

    sidebar: config.sidebar,

    socialLinks: [
      { icon: "github", link: "https://github.com/FrankFungcode/document-system" },
    ],
    search: {
      provider: "local",
    },
    docFooter: {
      prev: "上一页",
      next: "下一页",
    },
    lastUpdated: {
      text: "最后更新于",
      formatOptions: {
        dateStyle: "full", // full short
        timeStyle: "medium", // medium short
      },
    },
    outline: {
      level: [1, 6],
      label: "目录",
    },
  },
  vite: {
    publicDir: "../assets",
    server: {
      port: 41079,
    },
  },
  markdown: {
    image: {
      // 默认禁用；设置为 true 可为所有图片启用懒加载。
      lazyLoading: true
    }
  },
});
