import DefaultTheme from "vitepress/theme";
import { useRoute } from "vitepress";
import { watch, onMounted, nextTick } from "vue";
import "viewerjs/dist/viewer.min.css";
import imageViewer from "vitepress-plugin-image-viewer";
import "./global.css";

export default {
  extends: DefaultTheme,
  setup() {
    const route = useRoute();
    let currentViewer = null; // 用于保存 viewer 实例
    // 基于路由默认打开侧边栏并高亮
    const expandAndHighlightSidebar = () => {
      nextTick(() => {
        const path = route.path;
        const sidebarRoot = document.querySelector(".VPSidebar");
        if (!sidebarRoot) return;

        // 清除旧的高亮
        sidebarRoot
          .querySelectorAll(".VPSidebarItem a.active")
          .forEach((link) => {
            link.classList.remove("active");
          });

        // 所有 sidebar 链接
        const links = sidebarRoot.querySelectorAll(".VPSidebarItem a");
        let activeLink = null;

        // 找到当前路由对应的链接（允许模糊匹配）
        links.forEach((link) => {
          const href = link.getAttribute("href");
          if (href && (path === href || path.startsWith(href))) {
            activeLink = link;
          }
        });

        if (!activeLink) return;

        // ✅ 给当前链接添加高亮样式
        activeLink.classList.add("active");

        // ✅ 先折叠所有 section
        sidebarRoot.querySelectorAll(".collapsible").forEach((el) => {
          el.classList.add("collapsed");
        });

        // ✅ 展开当前路径所有上级目录
        let parent = activeLink.closest(".collapsible");
        while (parent) {
          parent.classList.remove("collapsed");
          parent = parent.parentElement?.closest(".collapsible");
        }

        // ✅ 平滑滚动到当前项
        activeLink.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    };
    // 顶部栏匹配前缀，子路由也高亮
    const updateNavbarActiveState = () => {
      nextTick(() => {
        const path = route.path;
        const navLinks = document.querySelectorAll(".VPNavBarMenuLink");

        navLinks.forEach((link) => {
          const href = link.getAttribute("href");

          // 清除旧状态
          link.classList.remove("active");

          // 前缀匹配：只要当前路径以 href 开头，就高亮
          if (
            href !== "/" && // 排除首页
            path.startsWith(href)
          ) {
            link.classList.add("active");
          }
        });
      });
    };

    onMounted(() => {
      // 弹框功能所需结构
      // html 这里有一个问题，就是不能获取body innerHTML在赋值回去，会导致页面功能异常
      document.body.insertAdjacentHTML(
        'beforeend',
        `
          <div class="message"></div>
          <div class="win_tip"></div>
        `
      );
      expandAndHighlightSidebar();
      updateNavbarActiveState();
      // copyText();
      copyInit();
      // 全局键盘事件初始化
      globalKeyboardInit();
    });
    watch(
      () => route.path,
      () => {
        expandAndHighlightSidebar();
        updateNavbarActiveState();
      }
    );

    imageViewer(route, "#VPContent", {
      // keyboard: false, // 禁用键盘事件
      interval: 1500, // 循环间隔毫秒
      title: [
        1,
        (image, imageData) => {
          // 这里 currentViewer 才能拿到 viewer 实例
          if (currentViewer) {
            const index = currentViewer.index + 1;
            const total = currentViewer.length;
            return `${index}/${total} - ${image.alt || ""} [${imageData.naturalWidth
              }×${imageData.naturalHeight}]`;
          }
          return `${image.alt || ""} [${imageData.naturalWidth}×${imageData.naturalHeight
            }]`;
        },
      ],
      toolbar: {
        zoomIn: true, // 放大
        zoomOut: true, // 缩小
        oneToOne: true, // 1:1 显示
        reset: true, // 重置
        prev: true, // 上一张
        play: true, // 播放（幻灯片模式）
        next: true, // 下一张
        rotateLeft: true, // 向左旋转
        rotateRight: true, // 向右旋转
        flipHorizontal: true, // 水平翻转
        flipVertical: true, // 垂直翻转
        download: function () {
          downloadCurrentImage(currentViewer);
        },
      },
      ready() {
        // Viewer 已初始化
        // 图片查看器快捷键
        document.addEventListener("keydown", (e) => {
          const viewer = currentViewer;
          if (!viewer || !viewer.isShown) return; // 只在viewer打开时响应

          switch (e.key.toLowerCase()) {
            case "l":
              viewer.rotate(-90);
              break;
            case "r":
              viewer.rotate(90);
              break;
            case "p":
              viewer.play({
                show: 4,
                large: true,
              });
              break;
            case "h": // 水平翻转
              currentViewer.scaleX(-currentViewer.imageData.scaleX);
              break;
            case "v": // 垂直翻转
              currentViewer.scaleY(-currentViewer.imageData.scaleY);
              break;
            case "d": // 下载当前图片
              e.preventDefault(); // 防止触发浏览器快捷键
              downloadCurrentImage(currentViewer);
              break;
          }
        });
      },
      view(e) {
        // ⚠️ 关键：每次图片被显示时更新当前 viewer 实例
        currentViewer = e.target.viewer;
      },
      shown() {
        // Viewer 已显示
        insertKeyboardExplain();
      },
    }); // 启用 viewerjs

    // 全局键盘事件初始化
    function globalKeyboardInit() {
      document.addEventListener("keydown", (e) => {
        // console.log(e.keyCode)
        if (e.altKey) {
          switch (e.keyCode) {
            case 83:
              // alt + s 回到顶部
              window.scrollTo({
                top: 0,
                behavior: 'smooth'
              });
              break;
            default:
              break;
          }
        }
      });
    }

    function copyInit() {
      $("body").addEventListener("click", function (e) {
        // 是否选中文本
        const s = window.getSelection().toString();
        // 当前元素
        const c = e.target;
        // 元素名称
        const cName = c.localName;
        const cpName = c.parentNode.localName;
        // 查找元素第一个code元素子集
        let n = c.querySelector("code");
        // 查找父级元素
        let p = c.parentNode;
        // 要复制的内容
        let text = "";
        // 循环查找子集
        while (n && n.localName && n.localName !== "code") {
          n = n.querySelector("code");
        }
        // 循环获取父级
        while (p && p.localName !== "code" && p.localName !== "body") {
          p = p["parentNode"];
        }
        if (s) {
          // 选中文本
          text = s;
        } else if (![cName, cpName].includes('a')) {
          text = c.textContent;
        }
        global_copy_text(text.trim());
      });
    }
    // 复制功能无依赖封装
    function global_copy_text(context) {
      if (String(context).trim() === "") {
        // onmessage("message message_err", "无复制内容!");
        return false;
      }
      const is = context.length >= 40;
      const text = is ? `${context.slice(0, 40)}...` : context;
      const oInput = document.createElement("textarea");
      oInput.value = context;
      document.body.appendChild(oInput);
      oInput.select();
      document.execCommand("copy");
      const oMc = $(".el-message__content");
      if (oMc) {
        oMc.textContent = `复制 ${text} 成功`;
      }
      onmessage("message message_success", `复制 ${text} 成功`);
      oInput.remove();
    }
    // 消息弹框控制
    let timer = null;
    function onmessage(className, text) {
      if (timer) {
        clearTimeout(timer);
      }
      $(".message").className = className;
      $(".message").textContent = text;
      $(".win_tip").className = "win_tip tip_shadow";
      timer = setTimeout(() => {
        $(".message").className = `message`;
        $(".win_tip").className = "win_tip";
      }, 1000);
    }
    // 获取元素
    function $(ele) {
      return document.querySelector(ele);
    }
  },
};
// 下载当前图片
function downloadCurrentImage(currentViewer) {
  const a = document.createElement("a");
  const arr = currentViewer.image.alt.split(".");
  const fileName = arr[0];
  const suffix = arr[1];
  a.href = currentViewer.image.src;
  a.download = `${fileName}_${Date.now()}.${suffix}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
// 图片查看器插入说明文档
function insertKeyboardExplain() {
  const container = document.querySelector(".viewer-container");
  if (container && !container.querySelector(".keyboard_explain")) {
    const overlay = document.createElement("div");
    overlay.className = "keyboard_explain";
    overlay.innerHTML = `<div class="keyboard_explain_text">Esc：退出全屏或关闭查看器或退出模式模式或停止播放</div>
                            <div class="keyboard_explain_text">Space：停止播放</div>
                            <div class="keyboard_explain_text">Tab：切换查看器中按钮的焦点状态</div>
                            <div class="keyboard_explain_text">Enter：在按钮上触发点击事件处理程序</div>
                            <div class="keyboard_explain_text">←：查看上一张图片</div>
                            <div class="keyboard_explain_text">→：查看下一张图片</div>
                            <div class="keyboard_explain_text">↑：放大图像</div>
                            <div class="keyboard_explain_text">↓：缩小图像</div>
                            <div class="keyboard_explain_text">Ctrl + 0：缩小到初始大小</div>
                            <div class="keyboard_explain_text">Ctrl + 1：放大到自然大</div>
                            <div class="keyboard_explain_text">L：往左旋转90度</div>
                            <div class="keyboard_explain_text">R：往右旋转90度</div>
                            <div class="keyboard_explain_text">P：全屏播放幻灯片</div>
                            <div class="keyboard_explain_text">H：水平翻转</div>
                            <div class="keyboard_explain_text">V：垂直翻转</div>
                            <div class="keyboard_explain_text">D：下载当前图片</div>`;
    container.appendChild(overlay);
  }
}
