import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface AgentContext {
  routePath: string
  routeName: string
  selectedEntityId?: string | number
  selectedEntityType?: 'project' | 'task' | 'bug' | 'user' | 'document'
  hoveredText?: string
  id?: string
  title?: string
  type?: 'PM' | 'DEV' | 'QA'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  uiComponent?: string
  uiProps?: Record<string, any>
  timestamp: number
}

export interface CotNode {
  id: string
  stepNumber: number
  type: 'event' | 'retrieval' | 'tool_call' | 'approval' | 'error' | 'success'
  nodeType?: 'event' | 'retrieval' | 'tool_call' | 'approval' | 'error' | 'success'
  label: string
  details?: string
  status: 'pending' | 'running' | 'success' | 'failed'
}

export interface SubAgent {
  id: string
  name: string
  role: 'QA' | 'Ops' | 'Dev'
  status: 'working' | 'idle'
  currentAction: string
  progress: number
}

export interface HermesSkill {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive'
  lastRun?: string
  triggerType: 'Event' | 'Manual' | 'Cron'
}

export const useAgentStore = defineStore('agent', () => {
  // --- 基础对话状态 ---
  const currentContext = ref<AgentContext>({
    routePath: '/',
    routeName: 'Dashboard'
  })
  const isAgentActive = ref(false)
  const isThinking = ref(false)
  const chatHistory = ref<ChatMessage[]>([])

  // --- Hermes 核心引擎状态 ---
  const mainStatus = ref<'idle' | 'thinking' | 'executing' | 'waiting_approval' | 'recovering'>('idle')
  
  // 融合工作台新状态
  const activeRole = ref<'ROLE_PROJECT_MANAGER' | 'ROLE_DEVELOPER' | 'ROLE_QA'>('ROLE_DEVELOPER')
  const copilotState = ref<'idle' | 'thinking' | 'waiting_approval' | 'completed'>('idle')
  
  // 1. 思维链 CoT 树
  const cotTree = ref<CotNode[]>([])
  const cotSteps = cotTree // Alias for test compatibility

  // 2. 拥有的自进化技能树
  const skills = ref<HermesSkill[]>([
    { id: 'e2e-crash-recovery', name: 'E2E 崩溃自愈排查', description: '分析 Playwright 测试报告，截图并智能定位 UI 元素碰撞，自动分配给匹配的开发。', status: 'active', triggerType: 'Event', lastRun: '2小时前' },
    { id: 'batch-assign-bugs', name: '跨模块 Bug 批量分拨', description: '自动比对缺陷描述与团队人员技术画像，执行最优人员匹配和一键批量派发。', status: 'active', triggerType: 'Manual', lastRun: '1天前' },
    { id: 'perf-lighthouse-watch', name: '性能衰退自动拦截', description: '定时夜间审计 Lighthouse 分数，若发生超过 10% 的衰减，则自动截屏、归档并发出警报。', status: 'active', triggerType: 'Cron', lastRun: '今天凌晨' }
  ])

  // 3. 并行子智能体负载
  const activeSubAgents = ref<SubAgent[]>([
    { id: 'sub-qa', name: 'Agent-QA', role: 'QA', status: 'idle', currentAction: '待命中', progress: 0 },
    { id: 'sub-ops', name: 'Agent-Ops', role: 'Ops', status: 'idle', currentAction: '待命中', progress: 0 },
    { id: 'sub-dev', name: 'Agent-Dev', role: 'Dev', status: 'idle', currentAction: '待命中', progress: 0 }
  ])

  // 4. 安全红线审批卡片
  const pendingApproval = ref<{
    id?: string
    approvalId?: string
    title: string
    action: string
    expectedOutcome: string
    codeDiffBefore?: string
    codeDiffAfter?: string
  } | null>(null)

  // --- Actions ---

  const updateContext = (context: Partial<AgentContext>) => {
    currentContext.value = { ...currentContext.value, ...context }
  }

  const toggleAgent = (force?: boolean) => {
    isAgentActive.value = force !== undefined ? force : !isAgentActive.value
  }

  const addMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    chatHistory.value.push({
      ...msg,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now()
    })
  }

  /**
   * 基础对话 & ⌘K 面板指令响应
   */
  const sendMessage = async (content: string) => {
    addMessage({ role: 'user', content })
    isThinking.value = true
    await new Promise(resolve => setTimeout(resolve, 1500))

    if (content.includes('高优') || content.includes('bug') || content.includes('分配')) {
      addMessage({
        role: 'assistant',
        content: '我已为您提取出相关的高优缺陷。您是否需要将它们一键指派给开发人员？',
        uiComponent: 'BatchAssignCard',
        uiProps: { itemsCount: 3, priority: 'HIGH' }
      })
    } else if (content.includes('进度') || content.includes('燃尽图')) {
      addMessage({
        role: 'assistant',
        content: '这是当前项目的燃尽图与进度预测。根据当前速率，存在轻微延期风险。',
        uiComponent: 'BurnDownChart',
        uiProps: { projectId: currentContext.value.selectedEntityId }
      })
    } else {
      addMessage({
        role: 'assistant',
        content: `收到。在 **${currentContext.value.routeName}** 页面下，我能帮您自动整理需求、生成用例，或者批量操作任务。`
      })
    }
    isThinking.value = false
  }

  /**
   * 新建自定义技能
   */
  const createCustomSkill = (name: string, desc: string, trigger: 'Event' | 'Manual' | 'Cron' = 'Manual') => {
    skills.value.unshift({
      id: `custom-${Math.random().toString(36).substring(2, 6)}`,
      name,
      description: desc,
      status: 'active',
      triggerType: trigger,
      lastRun: '从未运行'
    })
  }

  /**
   * 模拟：运行 [E2E崩溃自愈排查] 技能（包含：CoT树、并行子智能体分发、安全审批挂起、自修复和技能进化）
   */
  const runE2EPipelineSimulation = async () => {
    cotTree.value = []
    mainStatus.value = 'executing'
    pendingApproval.value = null

    // 重置子智能体
    activeSubAgents.value.forEach(a => {
      a.status = 'idle'
      a.currentAction = '就绪'
      a.progress = 0
    })

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

    // 1. 触发 Pipeline 崩溃事件
    cotTree.value.push({ id: '1', stepNumber: 1, type: 'event', label: '捕获到流水线 Pipeline #1084 崩溃事件', details: '分支: main | 模块: ProManage-Frontend | 崩溃类型: E2E UI Collision', status: 'success' })
    await sleep(1000)

    // 2. 检索历史记忆 (RAG)
    cotTree.value.push({ id: '2', stepNumber: 2, type: 'retrieval', label: '调取向量数据库检索类似 Bug 修复历史...', status: 'running' })
    await sleep(1200)
    cotTree.value[1]!.status = 'success'
    cotTree.value[1]!.details = '检索成功：在 3 周前曾出现过类似的【Avatar 成员列表渲染异常】。当时由前端李四通过在 projectStore.ts 中加入 || [] 兜底数组解决。置信度：92%'

    // 3. 启动子智能体 (Agent-QA & Agent-Dev 协同)
    cotTree.value.push({ id: '3', stepNumber: 3, type: 'tool_call', label: '分派子智能体并发处理：Agent-QA 启动 Headless Chrome 拍照；Agent-Dev 分析源码', status: 'running' })
    activeSubAgents.value[0]!.status = 'working'
    activeSubAgents.value[0]!.currentAction = 'Playwright Headless 截图审计中...'
    activeSubAgents.value[0]!.progress = 30
    activeSubAgents.value[2]!.status = 'working'
    activeSubAgents.value[2]!.currentAction = '检索 projectStore.ts 和 Detail.vue 源码...'
    activeSubAgents.value[2]!.progress = 50
    await sleep(1500)

    activeSubAgents.value[0]!.progress = 100
    activeSubAgents.value[2]!.progress = 100
    cotTree.value[2]!.status = 'success'
    cotTree.value[2]!.details = 'Agent-QA 发现详情页成员列表在 1280px 宽度下因为 DOM 加载延时发生 Null-Pointer 报错致使组件崩溃。\nAgent-Dev 精准匹配错误在 src/views/project/Detail.vue L368。'

    // 4. 自愈修复：尝试编写修复代码
    cotTree.value.push({ id: '4', stepNumber: 4, type: 'error', label: '代码试错与自愈中：尝试注入 DOM 等待加载等待时间，重跑测试...', status: 'running' })
    mainStatus.value = 'recovering'
    await sleep(1500)
    cotTree.value[3]!.status = 'success'
    cotTree.value[3]!.details = '自愈验证成功！通过在 Detail.vue 中挂载 wait_for_selector(L368) 替代原有的直接渲染，UI 崩溃问题解决。测试流水线 in 沙箱重试通过。'

    // 5. 敏感操作拦截 (Human-in-the-Loop 审批阻断)
    cotTree.value.push({ id: '5', stepNumber: 5, type: 'approval', label: '安全红线拦截：准备向代码库提交 Hotfix 修复代码并创建 Pull Request', status: 'running' })
    mainStatus.value = 'waiting_approval'
    pendingApproval.value = {
      id: 'app-001',
      title: '向主分支提交 Hotfix PR',
      action: 'git commit -m "fix(ui): add wait_for_selector fallback to prevent Detail.vue avatar crash" && git push origin hotfix-avatar',
      expectedOutcome: '合并后，将自动关闭 #381 号缺陷工单，修复全分辨率下头像加载导致的白屏崩溃问题。'
    }
  }

  /**
   * 同意人机协作审批
   */
  const approveAction = async () => {
    if (!pendingApproval.value) return
    mainStatus.value = 'executing'
    cotTree.value[4]!.status = 'success'
    cotTree.value[4]!.details = `用户已授权！PR 已成功提交并合并入主分支。对应的 Bug [#381] 已自动变更为 [已解决] 状态。`
    pendingApproval.value = null

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
    await sleep(1200)

    // 6. 自我进化：沉淀/更新技能树
    cotTree.value.push({
      id: '6',
      stepNumber: 6,
      type: 'success',
      label: '自主技能树沉淀完成：更新【E2E 崩溃自愈排查】技能脚本',
      details: '本次成功自愈的【DOM 加载延时等待】步骤已被永久沉淀入该技能的执行流程中。下次遇到相同错误，将不再尝试默认重跑，而是直接调用该自愈 Skill，预估排查耗时缩短 70%。',
      status: 'success'
    })

    mainStatus.value = 'idle'
    // 恢复子智能体状态
    activeSubAgents.value.forEach(a => {
      a.status = 'idle'
      a.currentAction = '待命中'
      a.progress = 0
    })
    
    // 触发技能去刷新时间
    const skill = skills.value.find(s => s.id === 'e2e-crash-recovery')
    if (skill) {
      skill.lastRun = '刚刚'
    }
  }

  /**
   * 中止/拒绝审批
   */
  const rejectAction = () => {
    if (!pendingApproval.value) return
    mainStatus.value = 'idle'
    cotTree.value[4]!.status = 'failed'
    cotTree.value[4]!.details = `用户拒绝了操作授权。Agent 执行已被安全中止。本次自动修复的代码已在本地沙箱安全清除，未对代码库造成影响。`
    pendingApproval.value = null

    activeSubAgents.value.forEach(a => {
      a.status = 'idle'
      a.currentAction = '待命中'
      a.progress = 0
    })
  }

  const resetCopilot = () => {
    copilotState.value = 'idle'
    currentContext.value = { routePath: '/', routeName: 'Dashboard' }
    cotTree.value = []
    pendingApproval.value = null
  }

  /**
   * 触发自愈 (Self-Heal) 模拟动作，服务于集成测试与前端大屏交互
   */
  const triggerSelfHeal = async (id: string, title: string) => {
    resetCopilot()
    copilotState.value = 'thinking'
    currentContext.value = {
      id,
      title: `自愈缺陷: ${title}`,
      type: 'DEV',
      routePath: '/dashboard',
      routeName: 'Dashboard'
    }

    const mockSteps: CotNode[] = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', type: 'retrieval', label: '正在定位源文件 ProjectCard.vue', status: 'success' },
      { id: '2', stepNumber: 2, nodeType: 'tool_call', type: 'tool_call', label: '沙箱内运行复现用例并自动生成补丁', status: 'success' },
      { id: '3', stepNumber: 3, nodeType: 'approval', type: 'approval', label: '申请合并代码 PR 补丁', status: 'pending' }
    ]

    // 第一步立即推入，确保测试同步期待
    cotTree.value.push(mockSteps[0]!)

    const runSteps = async () => {
      for (let i = 1; i < mockSteps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300))
        cotTree.value.push(mockSteps[i]!)
        if (mockSteps[i]!.nodeType === 'approval') {
          copilotState.value = 'waiting_approval'
          pendingApproval.value = {
            approvalId: `APP-${id}`,
            title: '排查布局自适应折叠 PR',
            action: 'git apply patch_flex_fix.diff',
            expectedOutcome: '所有布局重构测试 100% 通过',
            codeDiffBefore: `  .card-priority {\n-   flex-shrink: 1;\n+   flex-shrink: 0;\n    font-size: 12px;\n  }`,
            codeDiffAfter: `  .card-priority {\n+   flex-shrink: 0;\n+   flex-wrap: wrap;\n    font-size: 12px;\n  }`
          }
        }
      }
    }

    runSteps()
  }

  const triggerRequirementSplit = async (id: string, title: string) => {
    resetCopilot()
    copilotState.value = 'thinking'
    currentContext.value = {
      id,
      title: `分解需求: ${title}`,
      type: 'PM',
      routePath: '/dashboard',
      routeName: 'Dashboard'
    }

    const steps: CotNode[] = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', type: 'retrieval', label: '拉取现有类似上传卡片模板', status: 'success' },
      { id: '2', stepNumber: 2, nodeType: 'tool_call', type: 'tool_call', label: '利用 LLM 自动匹配最适合的开发团队', status: 'success' },
      { id: '3', stepNumber: 3, nodeType: 'approval', type: 'approval', label: '待 PM 授权自动下发 3 个子卡片', status: 'pending' }
    ]

    cotTree.value.push(steps[0]!)

    const runSteps = async () => {
      for (let i = 1; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300))
        cotTree.value.push(steps[i]!)
        if (steps[i]!.nodeType === 'approval') {
          copilotState.value = 'waiting_approval'
          pendingApproval.value = {
            approvalId: `APP-${id}`,
            title: '发布拆分后的敏捷任务卡',
            action: 'Create tasks inside Pinia Stores',
            expectedOutcome: '自动下发 3 个子工单给小张、阿伟、QA智脑'
          }
        }
      }
    }

    runSteps()
  }

  const triggerPipelineScan = async (id: string, title: string) => {
    resetCopilot()
    copilotState.value = 'thinking'
    currentContext.value = {
      id,
      title: `排查流水线: ${title}`,
      type: 'QA',
      routePath: '/dashboard',
      routeName: 'Dashboard'
    }

    const steps: CotNode[] = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', type: 'retrieval', label: '拉取流水线 CI/CD 失败控制台日志', status: 'success' },
      { id: '2', stepNumber: 2, nodeType: 'tool_call', type: 'tool_call', label: '触发 Headless 模拟录屏 & 智能截屏分析', status: 'success' },
      { id: '3', stepNumber: 3, nodeType: 'success', type: 'success', label: '测试用例自动修正完成，测试成功通过！', status: 'success' }
    ]

    cotTree.value.push(steps[0]!)

    const runSteps = async () => {
      for (let i = 1; i < steps.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 300))
        cotTree.value.push(steps[i]!)
      }
      copilotState.value = 'completed'
    }

    runSteps()
  }

  /**
   * 处理 HIL（Human-in-the-Loop）人机交互授权决策
   */
  const resolveApproval = async (status: 'approved' | 'rejected') => {
    if (status === 'approved') {
      copilotState.value = 'completed'
      cotTree.value.forEach(s => {
        if (s.nodeType === 'approval' || s.type === 'approval') s.status = 'success'
      })
      cotTree.value.push({
        id: Math.random().toString(36).substring(2, 6),
        stepNumber: cotTree.value.length + 1,
        type: 'success',
        nodeType: 'success',
        label: '授权任务发布与合并执行成功！',
        details: 'Hermes 协作流程执行完毕。所有监控指标正常，技能进化闭环沉淀。',
        status: 'success'
      })
    } else {
      resetCopilot()
    }
    pendingApproval.value = null
  }

  return {
    // 基础
    currentContext,
    isAgentActive,
    isThinking,
    chatHistory,
    updateContext,
    toggleAgent,
    addMessage,
    sendMessage,
    // Hermes 核心
    mainStatus,
    activeRole,
    copilotState,
    cotTree,
    cotSteps,
    skills,
    activeSubAgents,
    pendingApproval,
    createCustomSkill,
    runE2EPipelineSimulation,
    approveAction,
    rejectAction,
    resetCopilot,
    triggerSelfHeal,
    triggerRequirementSplit,
    triggerPipelineScan,
    resolveApproval
  }
})
