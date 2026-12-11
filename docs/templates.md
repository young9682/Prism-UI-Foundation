# 业务页面模板

在 Studio 的 **Templates** 页选择模板，入口会带上当前配色和深浅模式。下表中的路径相对于仓库根目录。启动本地服务后可以直接访问这些入口，也可以从源码链接查看页面实现。[本地模板目录](http://127.0.0.1:4173/studio/#templates)

| 页面 | 入口 | 可体验的操作 | 源码 |
| --- | --- | --- | --- |
| 仪表盘 | `index.html` | 切换环境和时间、查看图表、翻页与事件详情 | [HTML](https://github.com/young9682/Prism-UI-Foundation/blob/main/index.html) |
| 数据管理 | `examples/frameworks/react/index.html#data` | 按服务或团队搜索，筛选健康状态，分页，打开记录 | [React](https://github.com/young9682/Prism-UI-Foundation/blob/main/examples/frameworks/react/DataManagement.tsx) |
| 服务详情 | `examples/frameworks/react/index.html#detail/api-gateway` | 查看归属、容量与已恢复事件，关注服务，返回列表 | [React](https://github.com/young9682/Prism-UI-Foundation/blob/main/examples/frameworks/react/Detail.tsx) |
| 团队工作区 | `examples/frameworks/vue/index.html#workspace` | 添加成员，修改编辑者和查看者角色，检查重复邮箱 | [Vue](https://github.com/young9682/Prism-UI-Foundation/blob/main/examples/frameworks/vue/Workspace.vue) |
| 设置 | `examples/frameworks/vue/index.html#settings` | 修改工作区名称、时区和摘要偏好，保存或撤回编辑 | [Vue](https://github.com/young9682/Prism-UI-Foundation/blob/main/examples/frameworks/vue/Settings.vue) |
| 账户 | `examples/frameworks/vue/index.html#authentication` | 用演示码注册本地资料、登录、退出 | [Vue](https://github.com/young9682/Prism-UI-Foundation/blob/main/examples/frameworks/vue/Authentication.vue) |

React 服务目录复用仪表盘的事件记录。列表进入详情后，返回时会保留搜索、筛选和页码。Vue 团队页会读取设置页保存的工作区名称与时区。浏览器允许会话存储时，本地示例状态在同一标签页刷新后可恢复。

替换为业务数据时，可从 `examples/frameworks/react/services.ts` 接入服务清单和事件记录。Vue 的成员、设置和演示会话由 `examples/frameworks/vue/model.ts` 管理，表单逻辑位于各自的页面组件。

账户页的演示码直接显示在页面上，适合用虚构资料走通表单。接入真实业务时，应把身份校验、成员权限、通知和数据读写接到项目自己的服务端。六种艺术风格的活动页和灰度对比在 Studio 的 **Styles** 页。
