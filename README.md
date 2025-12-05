# Skia Skin Renderer

这个项目是一个实验性的 Minecraft 皮肤查看器，基于 [skinview3d](https://github.com/bs-community/skinview3d) 修改，使其能够在后端使用 [skia-canvas](https://github.com/samizdatco/skia-canvas) 进行渲染。

## 项目介绍

该项目的主要目标是将 skinview3d 及其依赖项修改为可以在 Node.js 环境中使用 skia-canvas 进行后端渲染，从而不需要浏览器环境即可生成 Minecraft 皮肤的预览图。

### 特点

- 基于 skinview3d 构建，保留了大部分原始功能
- 使用 skia-canvas 在后端渲染，无需浏览器环境
- 无额外依赖，所有必需的库都在项目中提供
- 包含修改后的 three.js（基于 r97 版本），将用到的模块修改为 es6 class 语法

### 当前状态

此项目仅为概念验证（Proof of Concept），因此可能存在一些问题和限制：

- 在特定角度下，头部底面不会被身体遮挡
- 皮肤线条的透视效果不正常
- 由于基于较旧版本的 three.js（r97），缺少一些现代特性
- CanvasRenderer 已从 newer versions of three.js 中移除，因此使用的是修改后的版本

此项目目前仅作为尝试性实现，可能不会继续更新。

## 项目结构

```
.
├── skia-skin-renderer/     # 主应用目录
├── skinview-utils/         # 修改后的 skinview3d 的工具库
├── skinview3d/             # 修改后的 skinview3d 库
├── three.js/               # 基于 r97 版本修改的 three.js
└── ...
```

## 使用方法

### 安装依赖

```bash
pnpm install
```

### 运行测试

项目包含几个测试脚本：

1. 基本测试脚本: [test.mjs](./skia-skin-renderer/src/test.mjs)
2. 皮肤测试脚本: [test-skin.mjs](./skia-skin-renderer/src/test-skin.mjs)

运行测试脚本:

```bash
node skia-skin-renderer/src/test-skin.mjs
```

### 启动 Web 服务器

项目还包含一个基于 Koa 的 Web 服务器，可以提供一个简单的 UI 来控制相机并获取渲染图：

```bash
cd skia-skin-renderer
npm start
```

然后访问 http://localhost:3000 查看控制界面。

## 已知问题

1. 特定角度下头部底面不会被身体遮挡
2. 皮肤线条透视效果不正常
3. 由于使用较旧版本的 three.js，可能存在一些兼容性问题

## 输出示例

渲染结果会保存为 `./skin-viewer-output.png`。

![示例图片](./skin-viewer-output.png)
![示例图片](./skin-viewer-output1.png)
![示例图片](./skin-viewer-output2.png)
![示例图片](./skin-viewer-output3.png)

## 许可证

本项目基于原始 skinview3d 和 three.js 的许可证，具体请参考相应目录下的 LICENSE 文件。
