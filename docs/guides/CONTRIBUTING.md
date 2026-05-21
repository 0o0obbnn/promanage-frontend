# ProManage Frontend 开发规约与贡献指南

欢迎参与 ProManage 前端项目的开发！本文档旨在统一团队代码风格与提交流程，提高代码可维护性和团队协作效率。

## 1. 目录结构规范

```text
src/
├── api/          # 接口请求封装，按业务模块划分
├── assets/       # 静态资源 (图片、全局样式、字体等)
├── components/   # 公共组件 (business/业务组件, common/基础通用组件)
├── hooks/        # 组合式 API (Vue Composables)
├── router/       # Vue Router 路由配置与守卫
├── stores/       # Pinia 状态管理模块
├── types/        # TypeScript 类型定义文件 (.d.ts)
├── utils/        # 工具函数 (格式化、存储、加密等)
└── views/        # 页面级视图组件，按路由层级嵌套
```

## 2. 命名规范

- **组件文件**: 使用 PascalCase，例如 `UserList.vue`, `ProjectDetail.vue`。
- **页面组件**: 尽量与路由名称保持一致。如果是默认首页，推荐用 `index.vue`。
- **工具函数/Hooks**: 使用 camelCase，例如 `formatDate.ts`, `useUserStore.ts`。对于 hook 必须以 `use` 开头。
- **常量**: 使用 UPPER_SNAKE_CASE，例如 `MAX_FILE_SIZE`，通常统一存放在 `src/utils/constants.ts` 中。

## 3. Vue 3 与 TypeScript 最佳实践

### Composition API
- 必须使用 `<script setup>` 语法糖。
- 不再使用 Mixins，复用逻辑请提取到 `hooks/` 下封装为 Composable。

### TypeScript
- **明确类型**: 避免使用 `any`，如果类型复杂可以使用 `unknown` 或定义详细的 Interface。
- **Props 与 Emits**: 必须在 `<script setup>` 中显式定义类型。
  ```vue
  <script setup lang="ts">
  interface Props {
    title: string;
    isActive?: boolean;
  }
  const props = withDefaults(defineProps<Props>(), {
    isActive: false
  });
  
  const emit = defineEmits<{
    (e: 'update', id: number): void;
  }>();
  </script>
  ```

## 4. Git 提交规范

我们遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范。提交信息格式如下：
`<type>(<scope>): <subject>`

**常用的 Type:**
- `feat`: 新增功能
- `fix`: 修复 bug
- `docs`: 文档变更
- `style`: 代码格式（不影响代码运行的变动）
- `refactor`: 重构（既不是新增功能，也不是修改bug的代码变动）
- `test`: 增加测试
- `chore`: 构建过程或辅助工具的变动

**示例:**
`feat(project): 增加甘特图导出PDF功能`
`fix(auth): 修复Token刷新时的并发竞态问题`

## 5. 安全与性能注意事项

- **防范 XSS**: 对于用户输入的文本，在显示前确保使用框架默认的插值 (`{{ text }}`) 防止注入。如果使用 `v-html`，必须通过 DOMPurify 进行清理。
- **防范 CSRF**: 确保发起非 GET 请求时，在 Request Header 中携带合法的 CSRF Token。
- **大文件与列表优化**: 使用虚拟列表渲染处理超过 100 条以上的数据渲染，合理使用 `v-once` 和 `v-memo`。
- **敏感信息**: 禁止在前端代码中硬编码任何 Secret/Password。

## 6. PR (Pull Request) 流程

1. 在开发新功能或修复 Bug 前，基于最新的 `main` 检出新分支。
   `git checkout -b feature/xxx` 或 `git checkout -b fix/xxx`
2. 本地开发，完成后执行静态检查与测试。
   `npm run lint` 和 `npm run test`
3. 提交代码并推送到远程仓库。
4. 提交 PR 到 `main` 分支，并在描述中关联对应的 Issue。
5. 至少需要一位其他开发人员进行 Code Review 后方可合并。
