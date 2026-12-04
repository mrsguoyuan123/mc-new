# AGENTS.md
## 项目基础信息
项目类型：uni-app Vue2 小程序项目
语法：Options API，禁止使用 <script setup>、Vue3组合式API
运行环境：微信小程序，HBuilderX开发

## 目录规范
- `pages`：业务页面目录，新增页面**必须手动在 pages.json 注册路由**
- `components`：全局公共组件
- `api`：接口请求模块
- `common`：工具函数、路由脚本（router.js）
- `store`：Vuex状态管理
- `static`：静态资源（图片等）
- `uni_modules`：uni插件，不要随意修改
- `unpackage`：编译产物，忽略修改

## 编码强制约束
1. 模板：原生uni组件（view/image/button等），样式单位优先 rpx
2. 组件导入：单文件默认导出，`import xxx from './xxx.vue'`，**不要解构 {}**
3. 空值渲染规则：所有展示字段统一使用 `formatEmpty` 工具函数
   - null / undefined / '' → 显示 `-`
4. 小程序限制：wxss中**不可以写本地图片 background-image**，背景图用<image>绝对定位底层实现
5. 新增npm包前，先询问我，不要自动安装依赖
6. 跳转使用 uni.navigateTo / uni.redirectTo，路径以 `/` 开头



## 禁止事项
禁止生成 Vue3 <script setup> 代码
禁止自动修改 pages.json 路由
禁止在css/wxss内引用本地static图片做背景
不要随意修改 uni_modules 内部代码
不要再停下来等我确认，也不要每步只回一句“接下来写xx”。 现在立刻把完整组件代码写进文件，不要先给我看代码、不要解释设计思路。写完只回复一行： 已创建。中途不要停下征求确认。

## 运行命令
开发：HBuilderX打开项目，运行到微信模拟器
