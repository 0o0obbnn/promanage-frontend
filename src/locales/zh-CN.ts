export default {
  common: {
    back: '返回',
    cancel: '取消',
    confirm: '确认',
    submit: '提交',
    loading: '加载中...',
    success: '操作成功',
    error: '操作失败',
    agreement: '我已阅读并同意',
    terms: '服务条款',
    privacy: '隐私政策',
    and: '与'
  },
  layout: {
    title: 'PROMANAGE',
    version: 'MISSION CONTROL',
    sync: 'SYNC',
    newMission: '新建任务',
    settings: '设置',
    systemConfig: '系统设置',
    navigation: {
      dashboard: '指挥甲板',
      projects: '项目矩阵',
      tasks: '任务流',
      test: '缺陷雷达',
      documents: '文档库',
      changes: '资源沙盘'
    },
    userMenu: {
      profile: '个人主页',
      logout: '退出登录'
    }
  },
  views: {
    auth: {
      login: {
        title: '登入控制中心',
        subtitle: '欢迎回来，请输入凭证以激活操作面板。',
        editorialSubtitle: '从一个严谨的控制台操作所有项目、代理和流水线。',
        username: '用户名 / 邮箱',
        password: '密码 / 口令',
        rememberMe: '记住此设备',
        forgotPassword: '忘记口令？',
        submit: '激活控制台',
        noAccount: '尚无权限？',
        registerNow: '申请加入',
        success: '登录成功。欢迎回来。',
        invalid: '无效的用户名或密码'
      },
      register: {
        bannerSub1: 'PROMANAGE · 指挥舱',
        bannerSub2: '正在加入工作台 # WS-001-PMG',
        bannerGetTitle: '核心权益',
        bannerGetItems: {
          identity: {
            title: '01 / 身份识别',
            desc: '独立沙盒环境与跨项目权限管理'
          },
          workspace: {
            title: '02 / 工作空间',
            desc: '专属 PM/DEV/QA 三角色工作台'
          },
          hermes: {
            title: '03 / 赫尔墨斯',
            desc: 'AI 副驾全流程辅助决策与执行'
          }
        },
        bannerStatsTitle: '运营统计',
        bannerStats: {
          workspaces: '工作空间',
          agents: 'AI 代理部署',
          avgOnboard: '平均入驻时间'
        },
        title: '开通你的工作台',
        subtitle: '三十秒内启用项目管理 + AI 副驾，加入团队 #WS-001-PMG。',
        step: '02 / 新操作员注册',
        username: '用户名',
        usernamePlaceholder: '3-20 个字符',
        email: '电子邮箱',
        emailPlaceholder: 'you@workspace.com',
        password: '输入密码',
        passwordPlaceholder: '≥ 8 字符',
        confirmPassword: '确认密码',
        confirmPasswordPlaceholder: '再次输入密码',
        submit: '开通工作台',
        hasAccount: '已有账号？',
        loginNow: '立即登录',
        success: '账号创建成功！请登录',
        error: '注册失败，请稍后重试',
        termsDev: '服务条款功能开发中...',
        privacyDev: '隐私政策功能开发中...',
        passwordMismatch: '两次输入的密码不一致',
        usernameRequired: '请输入用户名',
        usernameMin: '用户名至少3个字符',
        usernameMax: '用户名最多20个字符',
        emailRequired: '请输入邮箱地址',
        emailInvalid: '请输入有效的邮箱地址',
        passwordRequired: '请输入密码',
        passwordMin: '密码至少6个字符',
        passwordMax: '密码最多20个字符',
        confirmPasswordRequired: '请确认密码',
        agreementRequired: '请阅读并同意服务条款和隐私政策',
        strengthWeak: '强度：弱',
        strengthFair: '强度：一般',
        strengthRobust: '强度：强',
        strengthOptimal: '强度：极佳'
      },
      forgotPassword: {
        step: '02 / 安全验证与重置',
        title: '重设你的凭证',
        subtitle: '输入与你操作员账号关联的电子邮件地址，我们将向你发送重置令牌。',
        email: '绑定的安全邮箱',
        emailPlaceholder: 'you@workspace.com',
        submit: '发送重置令牌',
        success: '密码重置链接已发送到您的邮箱',
        error: '发送失败，请检查邮箱是否正确',
        backToLogin: '返回登入口',
        titleVerify: '验证并重置密码',
        codeSentTo: '验证码已发送至',
        expiresIn: '验证码有效期剩余',
        verificationCode: '验证码',
        newPassword: '新密码',
        confirmPassword: '确认新密码',
        submitReset: '激活新凭证',
        codeRequired: '请输入验证码',
        codeLength: '验证码必须为 6 位数字',
        passwordRequired: '请输入新密码',
        passwordMin: '新密码至少 6 位字符',
        passwordMismatch: '两次输入的密码不一致',
        emailRequired: '请输入电子邮箱',
        emailInvalid: '请输入有效的电子邮箱地址',
        systemStatus: '系统状态',
        networkLog: '网络日志',
        recoveryTelemetry: '安全恢复遥测',
        channel: '通道',
        secureMail: '安全邮箱',
        ipOrigin: 'IP 来源',
        agent: '代理核心',
        ttl: '生存时间',
        attemptRate: '尝试率',
        secureProtocol: '安全传输协议',
        protocolDesc: '本会话已使用 256 位 AES 加密。确认后，您的恢复凭证将在所有授权的网络节点间同步。',
        endToEndActive: '端到端加密激活',
        sysLinkOk: '系统连接正常',
        privacyProtocol: '隐私协议',
        termsOfService: '服务条款',
        apiStatus: 'API 状态',
        sendSuccess: '验证码已发送到您的邮箱，请查收',
        sendError: '发送失败，请稍后重试',
        resetSuccess: '密码重置成功！请使用新密码登录',
        resetError: '重置失败，请检查验证码是否正确'
      }
    }
  }
}
