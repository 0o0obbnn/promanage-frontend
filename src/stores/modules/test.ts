/**
 * 测试管理状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useCrudStore } from '@/composables/useCrudStore'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
import type {
  TestCase,
  TestCaseQueryParams,
  TestExecution,
  TestPlan,
  Bug,
  BugQueryParams,
  TestStatistics
} from '@/types/test'
import type { PageResult } from '@/types/global'
import * as testApi from '@/api/modules/test'

export const useTestStore = defineStore('test', () => {
  // Generic CRUD state for test cases
  const testCaseCrud = useCrudStore<TestCase, TestCaseQueryParams>({
    keyword: '',
    projectId: undefined,
    moduleId: undefined,
    type: undefined,
    priority: undefined,
    status: undefined,
    assigneeId: undefined,
    tags: [],
    sort: 'createdAt',
    order: 'desc'
  })

  // Generic CRUD state for bugs
  const bugCrud = useCrudStore<Bug, BugQueryParams>({
    keyword: '',
    projectId: undefined,
    moduleId: undefined,
    severity: undefined,
    priority: undefined,
    status: undefined,
    assigneeId: undefined,
    tags: [],
    sort: 'createdAt',
    order: 'desc'
  })

  // Domain-specific state
  const testCaseExecutions = ref<TestExecution[]>([])
  const testPlans = ref<TestPlan[]>([])
  const currentTestPlan = ref<TestPlan | null>(null)

  const statistics = ref<TestStatistics | null>(null)
  const tags = ref<string[]>([])
  const modules = ref<{ id: number; name: string }[]>([])

  const loading = ref(false)
  const selectedTestCaseIds = ref<number[]>([])
  const selectedBugIds = ref<number[]>([])

  // Getters - Test Cases
  const hasTestCases = computed(() => testCaseCrud.list.value.length > 0)
  const selectedTestCases = computed(() =>
    testCaseCrud.list.value.filter(tc => selectedTestCaseIds.value.includes(tc.id))
  )
  const selectedTestCaseCount = computed(() => selectedTestCaseIds.value.length)

  // Getters - Bugs
  const hasBugs = computed(() => bugCrud.list.value.length > 0)
  const selectedBugs = computed(() =>
    bugCrud.list.value.filter(bug => selectedBugIds.value.includes(bug.id))
  )
  const selectedBugCount = computed(() => selectedBugIds.value.length)

  /**
   * 获取测试用例列表
   */
  const fetchTestCases = async (params?: Partial<TestCaseQueryParams>): Promise<Result<PageResult<TestCase>, string>> => {
    loading.value = true
    const result = await testCaseCrud.fetchList(testApi.getTestCaseList, params, '获取测试用例列表失败')
    loading.value = false
    return result
  }

  /**
   * 获取测试用例详情
   */
  const fetchTestCaseDetail = async (id: number): Promise<Result<TestCase, string>> => {
    try {
      loading.value = true
      const testCase = await testApi.getTestCaseDetail(id)
      testCaseCrud.current.value = testCase
      return ok(testCase)
    } catch (error) {
      console.error('Fetch test case detail failed:', error)
      return err('获取测试用例详情失败')
    } finally {
      loading.value = false
    }
  }

  /**
   * 创建测试用例
   */
  const createTestCase = async (data: any): Promise<Result<TestCase, string>> => {
    try {
      const testCase = await testApi.createTestCase(data)
      await fetchTestCases()
      return ok(testCase)
    } catch (error) {
      console.error('Create test case failed:', error)
      return err('测试用例创建失败')
    }
  }

  /**
   * 更新测试用例
   */
  const updateTestCase = async (id: number, data: any): Promise<Result<TestCase, string>> => {
    try {
      const testCase = await testApi.updateTestCase(id, data)

      const index = testCaseCrud.list.value.findIndex(tc => tc.id === id)
      if (index !== -1) {
        testCaseCrud.list.value[index] = testCase
      }

      if (testCaseCrud.current.value?.id === id) {
        testCaseCrud.current.value = testCase
      }

      return ok(testCase)
    } catch (error) {
      console.error('Update test case failed:', error)
      return err('测试用例更新失败')
    }
  }

  /**
   * 删除测试用例
   */
  const deleteTestCase = async (id: number): Promise<Result<void, string>> => {
    try {
      await testApi.deleteTestCase(id)
      testCaseCrud.list.value = testCaseCrud.list.value.filter(tc => tc.id !== id)
      testCaseCrud.pagination.value.total -= 1
      return ok(undefined)
    } catch (error) {
      console.error('Delete test case failed:', error)
      return err('测试用例删除失败')
    }
  }

  /**
   * 批量删除测试用例
   */
  const batchDeleteTestCases = async (ids: number[]): Promise<Result<void, string>> => {
    try {
      await testApi.batchDeleteTestCases(ids)
      await fetchTestCases()
      selectedTestCaseIds.value = []
      return ok(undefined)
    } catch (error) {
      console.error('Batch delete test cases failed:', error)
      return err('批量删除失败')
    }
  }

  /**
   * 复制测试用例
   */
  const copyTestCase = async (id: number): Promise<Result<TestCase, string>> => {
    try {
      const testCase = await testApi.copyTestCase(id)
      await fetchTestCases()
      return ok(testCase)
    } catch (error) {
      console.error('Copy test case failed:', error)
      return err('测试用例复制失败')
    }
  }

  /**
   * 批量复制测试用例
   */
  const batchCopyTestCases = async (ids: number[]): Promise<Result<TestCase[], string>> => {
    try {
      const testCases = await testApi.batchCopyTestCases(ids)
      await fetchTestCases()
      return ok(testCases)
    } catch (error) {
      console.error('Batch copy test cases failed:', error)
      return err('批量复制失败')
    }
  }

  /**
   * 执行测试用例
   */
  const executeTestCase = async (data: any): Promise<Result<TestExecution, string>> => {
    try {
      const execution = await testApi.executeTestCase(data)
      await fetchTestCases()
      return ok(execution)
    } catch (error) {
      console.error('Execute test case failed:', error)
      return err('测试用例执行失败')
    }
  }

  /**
   * 批量执行测试用例
   */
  const batchExecuteTestCases = async (testCaseIds: number[], testPlanId?: number): Promise<Result<void, string>> => {
    try {
      await testApi.batchExecuteTestCases(testCaseIds, testPlanId)
      await fetchTestCases()
      return ok(undefined)
    } catch (error) {
      console.error('Batch execute test cases failed:', error)
      return err('批量执行失败')
    }
  }

  /**
   * 获取测试用例执行历史
   */
  const fetchTestCaseExecutions = async (testCaseId: number): Promise<Result<TestExecution[], string>> => {
    try {
      const executions = await testApi.getTestCaseExecutions(testCaseId)
      testCaseExecutions.value = executions
      return ok(executions)
    } catch (error) {
      console.error('Fetch test case executions failed:', error)
      return err('获取执行历史失败')
    }
  }

  /**
   * 获取测试计划列表
   */
  const fetchTestPlans = async (projectId?: number): Promise<Result<TestPlan[], string>> => {
    try {
      const plans = await testApi.getTestPlans(projectId)
      testPlans.value = plans
      return ok(plans)
    } catch (error) {
      console.error('Fetch test plans failed:', error)
      return err('获取测试计划失败')
    }
  }

  /**
   * 创建测试计划
   */
  const createTestPlan = async (data: any): Promise<Result<TestPlan, string>> => {
    try {
      const plan = await testApi.createTestPlan(data)
      await fetchTestPlans(data.projectId)
      return ok(plan)
    } catch (error) {
      console.error('Create test plan failed:', error)
      return err('测试计划创建失败')
    }
  }

  /**
   * 获取缺陷列表
   */
  const fetchBugs = async (params?: Partial<BugQueryParams>): Promise<Result<PageResult<Bug>, string>> => {
    loading.value = true
    const result = await bugCrud.fetchList(testApi.getBugList, params, '获取缺陷列表失败')
    loading.value = false
    return result
  }

  /**
   * 获取缺陷详情
   */
  const fetchBugDetail = async (id: number): Promise<Result<Bug, string>> => {
    try {
      loading.value = true
      const bug = await testApi.getBugDetail(id)
      bugCrud.current.value = bug
      return ok(bug)
    } catch (error) {
      console.error('Fetch bug detail failed:', error)
      return err('获取缺陷详情失败')
    } finally {
      loading.value = false
    }
  }

  /**
   * 创建缺陷
   */
  const createBug = async (data: any): Promise<Result<Bug, string>> => {
    try {
      const bug = await testApi.createBug(data)
      await fetchBugs()
      return ok(bug)
    } catch (error) {
      console.error('Create bug failed:', error)
      return err('缺陷创建失败')
    }
  }

  /**
   * 更新缺陷
   */
  const updateBug = async (id: number, data: any): Promise<Result<Bug, string>> => {
    try {
      const bug = await testApi.updateBug(id, data)

      const index = bugCrud.list.value.findIndex(b => b.id === id)
      if (index !== -1) {
        bugCrud.list.value[index] = bug
      }

      if (bugCrud.current.value?.id === id) {
        bugCrud.current.value = bug
      }

      return ok(bug)
    } catch (error) {
      console.error('Update bug failed:', error)
      return err('缺陷更新失败')
    }
  }

  /**
   * 更新缺陷状态
   */
  const updateBugStatus = async (id: number, status: string, comment?: string): Promise<Result<Bug, string>> => {
    try {
      const bug = await testApi.updateBugStatus(id, status, comment)

      const index = bugCrud.list.value.findIndex(b => b.id === id)
      if (index !== -1) {
        bugCrud.list.value[index] = bug
      }

      if (bugCrud.current.value?.id === id) {
        bugCrud.current.value = bug
      }

      return ok(bug)
    } catch (error) {
      console.error('Update bug status failed:', error)
      return err('缺陷状态更新失败')
    }
  }

  /**
   * 删除缺陷
   */
  const deleteBug = async (id: number): Promise<Result<void, string>> => {
    try {
      await testApi.deleteBug(id)
      bugCrud.list.value = bugCrud.list.value.filter(b => b.id !== id)
      bugCrud.pagination.value.total -= 1
      return ok(undefined)
    } catch (error) {
      console.error('Delete bug failed:', error)
      return err('缺陷删除失败')
    }
  }

  /**
   * 批量删除缺陷
   */
  const batchDeleteBugs = async (ids: number[]): Promise<Result<void, string>> => {
    try {
      await testApi.batchDeleteBugs(ids)
      await fetchBugs()
      selectedBugIds.value = []
      return ok(undefined)
    } catch (error) {
      console.error('Batch delete bugs failed:', error)
      return err('批量删除失败')
    }
  }

  /**
   * 获取测试统计信息
   */
  const fetchStatistics = async (projectId?: number): Promise<Result<TestStatistics, string>> => {
    try {
      const stats = await testApi.getTestStatistics(projectId)
      statistics.value = stats
      return ok(stats)
    } catch (error) {
      console.error('Fetch statistics failed:', error)
      return err('获取统计信息失败')
    }
  }

  /**
   * 获取标签列表
   */
  const fetchTags = async (projectId?: number): Promise<Result<string[], string>> => {
    try {
      const result = await testApi.getTestTags(projectId)
      tags.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch tags failed:', error)
      return err('获取标签失败')
    }
  }

  /**
   * 获取模块列表
   */
  const fetchModules = async (projectId: number): Promise<Result<{ id: number; name: string }[], string>> => {
    try {
      const result = await testApi.getTestModules(projectId)
      modules.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch modules failed:', error)
      return err('获取模块失败')
    }
  }

  /**
   * 选择测试用例
   */
  const toggleTestCaseSelect = (id: number) => {
    const index = selectedTestCaseIds.value.indexOf(id)
    if (index > -1) {
      selectedTestCaseIds.value.splice(index, 1)
    } else {
      selectedTestCaseIds.value.push(id)
    }
  }

  /**
   * 全选测试用例
   */
  const selectAllTestCases = () => {
    selectedTestCaseIds.value = testCaseCrud.list.value.map(tc => tc.id)
  }

  /**
   * 清空测试用例选择
   */
  const clearTestCaseSelection = () => {
    selectedTestCaseIds.value = []
  }

  /**
   * 选择缺陷
   */
  const toggleBugSelect = (id: number) => {
    const index = selectedBugIds.value.indexOf(id)
    if (index > -1) {
      selectedBugIds.value.splice(index, 1)
    } else {
      selectedBugIds.value.push(id)
    }
  }

  /**
   * 全选缺陷
   */
  const selectAllBugs = () => {
    selectedBugIds.value = bugCrud.list.value.map(b => b.id)
  }

  /**
   * 清空缺陷选择
   */
  const clearBugSelection = () => {
    selectedBugIds.value = []
  }

  return {
    // State (from crud + domain-specific)
    testCaseList: testCaseCrud.list,
    currentTestCase: testCaseCrud.current,
    testCaseExecutions,
    testCasePagination: testCaseCrud.pagination,
    testCaseQueryParams: testCaseCrud.queryParams,
    testPlans,
    currentTestPlan,
    bugList: bugCrud.list,
    currentBug: bugCrud.current,
    bugPagination: bugCrud.pagination,
    bugQueryParams: bugCrud.queryParams,
    statistics,
    tags,
    modules,
    loading,
    selectedTestCaseIds,
    selectedBugIds,
    // Getters
    hasTestCases,
    selectedTestCases,
    selectedTestCaseCount,
    hasBugs,
    selectedBugs,
    selectedBugCount,
    // Actions
    fetchTestCases,
    fetchTestCaseDetail,
    createTestCase,
    updateTestCase,
    deleteTestCase,
    batchDeleteTestCases,
    copyTestCase,
    batchCopyTestCases,
    executeTestCase,
    batchExecuteTestCases,
    fetchTestCaseExecutions,
    fetchTestPlans,
    createTestPlan,
    fetchBugs,
    fetchBugDetail,
    createBug,
    updateBug,
    updateBugStatus,
    deleteBug,
    batchDeleteBugs,
    fetchStatistics,
    fetchTags,
    fetchModules,
    setTestCaseQueryParams: testCaseCrud.setQueryParams,
    resetTestCaseQueryParams: () => testCaseCrud.resetQueryParams({
      keyword: '',
      projectId: undefined,
      moduleId: undefined,
      type: undefined,
      priority: undefined,
      status: undefined,
      assigneeId: undefined,
      tags: [],
      sort: 'createdAt',
      order: 'desc'
    }),
    setBugQueryParams: bugCrud.setQueryParams,
    resetBugQueryParams: () => bugCrud.resetQueryParams({
      keyword: '',
      projectId: undefined,
      moduleId: undefined,
      severity: undefined,
      priority: undefined,
      status: undefined,
      assigneeId: undefined,
      tags: [],
      sort: 'createdAt',
      order: 'desc'
    }),
    setTestCasePagination: testCaseCrud.setPagination,
    setBugPagination: bugCrud.setPagination,
    toggleTestCaseSelect,
    selectAllTestCases,
    clearTestCaseSelection,
    toggleBugSelect,
    selectAllBugs,
    clearBugSelection
  }
})
