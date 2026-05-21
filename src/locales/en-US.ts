export default {
  common: {
    back: 'Back',
    cancel: 'Cancel',
    confirm: 'Confirm',
    submit: 'Submit',
    loading: 'Loading...',
    success: 'Operation Successful',
    error: 'Operation Failed',
    agreement: 'I have read and agree to the',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    and: 'and'
  },
  layout: {
    title: 'PROMANAGE',
    version: 'MISSION CONTROL',
    sync: 'SYNC',
    newMission: 'NEW MISSION',
    settings: 'Settings',
    systemConfig: 'System Config',
    navigation: {
      dashboard: 'Command Deck',
      projects: 'Project Matrix',
      tasks: 'Task Flow',
      test: 'Bug Radar',
      documents: 'Document Vault',
      changes: 'Resource Board'
    },
    userMenu: {
      profile: 'Profile',
      logout: 'Logout'
    }
  },
  views: {
    auth: {
      login: {
        title: 'MISSION CONTROL ACCESS',
        subtitle: 'Welcome back. Please input credentials to activate operations panel.',
        editorialSubtitle: 'Operate every project, agent and pipeline from one disciplined surface.',
        username: 'USERNAME / EMAIL',
        password: 'PASSWORD / PASSPHRASE',
        rememberMe: 'Remember this device',
        forgotPassword: 'Forgot password?',
        submit: 'ACTIVATE CONSOLE',
        noAccount: 'No Access?',
        registerNow: 'Apply for Identity',
        success: 'Login successful. Welcome back.',
        invalid: 'Invalid username or password'
      },
      register: {
        bannerSub1: 'PROMANAGE · COMMAND_DECK',
        bannerSub2: 'JOINING WORKSPACE # WS-001-PMG',
        bannerGetTitle: 'WHAT YOU GET',
        bannerGetItems: {
          identity: {
            title: '01 / IDENTITY',
            desc: 'Isolated sandbox environment & cross-project authorization management'
          },
          workspace: {
            title: '02 / WORKSPACE',
            desc: 'Dedicated PM/DEV/QA three-role workstations'
          },
          hermes: {
            title: '03 / HERMES',
            desc: 'AI Copilot full-lifecycle auxiliary decision & execution'
          }
        },
        bannerStatsTitle: 'OPERATOR STATS',
        bannerStats: {
          workspaces: 'WORKSPACES',
          agents: 'AGENTS DEPLOYED',
          avgOnboard: 'AVG ONBOARD TIME'
        },
        title: 'CLAIM YOUR WORKSTATION',
        subtitle: 'Enable project management & AI Copilot in under thirty seconds, join team #WS-001-PMG.',
        step: '02 / NEW OPERATOR REGISTRATION',
        username: 'USERNAME',
        usernamePlaceholder: '3-20 characters',
        email: 'EMAIL',
        emailPlaceholder: 'you@workspace.com',
        password: 'PASSPHRASE',
        passwordPlaceholder: '≥ 8 characters',
        confirmPassword: 'CONFIRM PASSPHRASE',
        confirmPasswordPlaceholder: 'Re-enter password',
        submit: 'PROVISION WORKSTATION',
        hasAccount: 'Already have an identity?',
        loginNow: 'Login immediately',
        success: 'Account created successfully! Please login',
        error: 'Registration failed, please try again later',
        termsDev: 'Terms of Service is under development...',
        privacyDev: 'Privacy Policy is under development...',
        passwordMismatch: 'Passwords do not match',
        usernameRequired: 'Please input username',
        usernameMin: 'Username must be at least 3 characters',
        usernameMax: 'Username must be at most 20 characters',
        emailRequired: 'Please input email address',
        emailInvalid: 'Please input a valid email address',
        passwordRequired: 'Please input passphrase',
        passwordMin: 'Passphrase must be at least 6 characters',
        passwordMax: 'Passphrase must be at most 20 characters',
        confirmPasswordRequired: 'Please confirm passphrase',
        agreementRequired: 'Please read and agree to the Terms of Service and Privacy Policy',
        strengthWeak: 'STRENGTH: WEAK',
        strengthFair: 'STRENGTH: FAIR',
        strengthRobust: 'STRENGTH: ROBUST',
        strengthOptimal: 'STRENGTH: OPTIMAL'
      },
      forgotPassword: {
        step: '02 / VERIFICATION & RECOVERY',
        title: 'RESET CREDENTIALS',
        subtitle: 'Enter the safe email address associated with your operator identity. We will transmit a reset token.',
        email: 'SAFE EMAIL ADDRESS',
        emailPlaceholder: 'you@workspace.com',
        submit: 'TRANSMIT RESET TOKEN',
        success: 'Password reset link has been dispatched to your email',
        error: 'Failed to send token, please check your email address',
        backToLogin: 'Return to Terminal Access',
        titleVerify: 'Verify and reset',
        codeSentTo: 'Verification code dispatched to',
        expiresIn: 'Expires in',
        verificationCode: 'Verification Code',
        newPassword: 'New Passphrase',
        confirmPassword: 'Confirm Passphrase',
        submitReset: 'Activate Credentials',
        codeRequired: 'Please input verification code',
        codeLength: 'Verification code must be 6 digits',
        passwordRequired: 'Please input new passphrase',
        passwordMin: 'Passphrase must be at least 6 characters',
        passwordMismatch: 'Passwords do not match',
        emailRequired: 'Please input email address',
        emailInvalid: 'Please input a valid email address',
        systemStatus: 'System Status',
        networkLog: 'Network Log',
        recoveryTelemetry: 'RECOVERY TELEMETRY',
        channel: 'CHANNEL',
        secureMail: 'SECURE_MAIL',
        ipOrigin: 'IP_ORIGIN',
        agent: 'AGENT',
        ttl: 'TTL',
        attemptRate: 'ATTEMPT_RATE',
        secureProtocol: 'Secure Protocol',
        protocolDesc: 'This session is encrypted using 256-bit AES. Your recovery credentials will be synchronized across all authorized network nodes upon confirmation.',
        endToEndActive: 'END-TO-END ACTIVE',
        sysLinkOk: 'SYS_LINK_OK',
        privacyProtocol: 'Privacy Protocol',
        termsOfService: 'Terms of Service',
        apiStatus: 'API Status',
        sendSuccess: 'Verification code has been dispatched to your email',
        sendError: 'Failed to send token, please try again later',
        resetSuccess: 'Password reset successfully! Please login with your new passphrase',
        resetError: 'Reset failed, please check if the verification code is correct'
      }
    }
  }
}
