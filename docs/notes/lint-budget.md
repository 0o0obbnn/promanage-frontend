# ESLint 预算与警告治理规范

本文档记录了 `promanage-frontend` 的 ESLint 警告基线预算，并约定了团队在后续开发中的代码规范，以逐步消除历史警告并确保新代码的高质量。

## 警告基线与预算控制

为了防止历史遗留警告的无限增殖，我们引入了基于 `--max-warnings` 的 Lint 预算控制机制（即 **Lint Warning Budget**）。

- **初始警告数 (Baseline)**: 659 个警告，0 个错误。
- **当前预算阈值**: 659
- **校验命令**: `npm run lint:strict` (对应执行 `eslint . --max-warnings 659`)

> [!IMPORTANT]
> 任何向仓库提交的代码如果导致警告总数超过 **659**，`npm run lint:strict` 将抛出非零退出码导致构建/流水线失败。

## 零警告约定 (Zero-Warning Policy)

1. **新引入代码**: 必须保证 **100% 零 Warning 和 零 Error**。新编写的组件、Composables、API 层、Store 层代码严禁出现任何未使用的变量、未声明的 `any` 类型、废弃语法等警告。
2. **历史代码重构**: 
   - 鼓励在开发新功能或修复 Bug 时，顺手清理所涉及模块的 ESLint 警告。
   - 每次成功清理并减少警告数后，应主动下调 `package.json` 中 `lint:strict` 命令的 `--max-warnings` 数值，锁住治理成果。
3. **禁用不当的 Lint 规避**:
   - 严禁滥用 `// eslint-disable-next-line`。只有在确认是第三方库定义限制等极其特殊情况下，并在写明注释说明原因后方可使用。
