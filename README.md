# 图片色相调节

从 Figma 当前插件导出的原始源码，修订 24。

- `code.ts`：Figma 插件逻辑。
- `ui.html`：插件界面、色相处理及拖动交互。
- `manifest.json`：Figma 返回的原始清单。
- `figma-version.json`：插件 ID 与云端版本。

当前版本：`441d2c6ff841dd5e509353ce48f854f717f3cfa4`。

本目录保存源代码。原始清单指向 `code.js`，本次未生成编译产物，因此不能直接作为桌面开发插件导入；后续本地开发需配置 TypeScript 编译及适用的开发清单。
