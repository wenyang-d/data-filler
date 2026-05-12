# Data Filler

一个用于生成测试数据并填入当前网页输入框的 Chrome 扩展，适合联调、表单测试和后台录入测试。

项目基于 `Chrome Extension Manifest V3`、`Vue 3`、`TypeScript` 和 `Vite`。

## 功能

- 生成随机手机号
- 生成随机姓名
- 生成随机身份证号（男 / 女）
- 将生成结果填入当前输入框
- 可选自动复制到剪贴板
- 支持 3 组自定义数据集
- 支持右键菜单和快捷键触发

## 安装

### 方式一：从 GitHub Release 安装

1. 打开仓库的 Releases 页面
2. 下载最新的 `data-filler-v0.1.0-dist.zip`
3. 解压后得到 `dist/` 目录
4. 打开 `chrome://extensions`
5. 开启右上角“开发者模式”
6. 点击“加载已解压的扩展程序”
7. 选择解压后的 `dist` 目录

Release 页面：

`https://github.com/wenyang-d/data-filler/releases`

### 方式二：本地构建安装

```bash
npm install
npm run build
```

构建完成后，产物位于 `dist/`，再按上面的扩展加载步骤导入即可。

## 使用方式

### 右键菜单填充

1. 在网页中右键点击目标输入框
2. 在菜单中找到 `Data Filler`
3. 选择需要的数据类型

内置菜单：

- `q:phoneNumber`
- `w:idno(man)`
- `e:idno(woman)`
- `r:name`

扩展会尝试：

- 复制生成结果到剪贴板
- 将结果写入刚才选中的输入框

### 快捷键填充

当前默认快捷键：

```text
Ctrl + Shift + Q
```

作用：

- 生成随机手机号
- 填入当前活动输入框
- 同时复制到剪贴板

## 自定义数据集

点击扩展图标后会打开 Side Panel 设置页。

可以配置：

- 是否自动复制到剪贴板
- 最多 3 组自定义数据集
- 每组数据集的名称和候选值

数据支持以下分隔方式：

- 英文逗号 `,`
- 中文逗号 `，`
- 换行

示例：

```text
张三
李四
王五
```

```text
上海,北京,杭州,深圳
```

保存后会自动出现在右键菜单中。

## 开发

### 环境要求

- Node.js 18+
- npm 9+
- 支持 Manifest V3 和 Side Panel 的 Chromium 浏览器

推荐浏览器：

- Google Chrome
- Microsoft Edge
- Chromium

### 常用命令

```bash
npm install
npm run build
```

这是浏览器扩展项目，调试流程通常是：

1. 修改代码
2. 执行 `npm run build`
3. 回到 `chrome://extensions`
4. 点击“重新加载”
5. 在目标页面复测

## 发布说明

- 仓库中的 `dist/` 默认不入库
- 发布时通过 GitHub Release 提供打包好的扩展构建产物
- 当前 release 资产命名为 `data-filler-v0.1.0-dist.zip`

## 主要文件

- `manifest.config.ts`：扩展清单配置
- `src/service-worker.ts`：后台逻辑、右键菜单、快捷键和页面注入
- `src/page/App.vue`：Side Panel 入口
- `src/page/components/General.vue`：设置页和自定义数据集配置
- `src/common/gen-data.ts`：测试数据生成逻辑
- `src/types.ts`：设置项类型定义

## 已知限制

- 浏览器内部页等特殊页面无法注入脚本
- 目标元素不是 `input` 或 `textarea` 时不会强制写入
- 部分站点会限制剪贴板能力，扩展会尝试回退复制方案

## 故障排查

### 右键菜单点击后没有填入

优先检查：

- 是否先右键点击了目标输入框
- 目标元素是否为 `input` 或 `textarea`
- 扩展是否已经重新加载为最新构建结果

### 没有复制到剪贴板

检查：

- 设置页中“自动复制到剪贴板”是否开启
- 当前页面是否限制了复制行为
- 浏览器是否授予扩展对应权限

### 修改代码后看不到效果

重新执行：

```bash
npm run build
```

然后在扩展管理页点击“重新加载”。

## 许可证

本项目采用 `MIT` 许可证，详见 `LICENSE`。
