import type { SurveyCopy } from './surveyCopy';

/** Survey page — Simplified Chinese. */
export const zh: SurveyCopy = {
  meta: {
    title: '全球薪酬基准调研 — 立即参与 | CryptoPayScale.io',
    description:
      '加入 150 多家机构，参与 CryptoPayScale 全球薪酬基准调研。每个周期提交一次数据，作为完整、按时提交的参与者，即可免费获得经过校准的薪资、奖金与人员流失基准。',
    ogTitle: '立即参与 — 全球薪酬基准调研',
    ogDescription: '每个周期提交一次，全年对标市场。完整、按时提交的参与者可免费获得经过校准的市场结果。',
    pageName: '全球薪酬基准调研 — 参与邀请',
    pageDescription:
      'CryptoPayScale 全球薪酬基准调研参与邀请：按季度收集薪资、奖金、薪酬结构变动、招聘与人员流失数据，完整、按时提交者可免费获得结果。',
  },
  chrome: {
    sections: {
      problem: '为什么',
      products: '产品',
      frontier: '薪效前沿',
      roadmap: '路线图',
      ecosystem: '生态系统',
    },
    survey: '调研',
    jobBenchmark: '职位对标',
    openPlatform: '打开平台',
    menu: '菜单',
    backToTop: '返回顶部',
    footerPreparedBy: '出品',
    footerTagline: '战略与 Web3 咨询',
  },
  languageLabel: '语言',
  hero: {
    tag: '参与邀请 · 2027 年度周期',
    title: { lead: '全球薪酬基准调研——', accent: '一次提交，全年对标', trail: '' },
    sub: '诚邀贵机构加入 CryptoPayScale 全球薪酬基准调研。完整、按时提交数据的参与者可免费获得经过校准的市场结果——涵盖薪资、奖金、薪酬结构变动与人员流失——并通过实时平台交付，而非静态报告。',
    ctaPrimary: '报名参与 →',
    ctaSecondary: '了解调研内容',
    stats: {
      organizations: '参与机构',
      cycles: '每年数据收集周期',
      sectors: '覆盖行业集群',
      cost: '完整、按时提交者的费用',
    },
  },
  about: {
    eyebrow: '关于本调研',
    title: '滚动更新的基准，而非年度快照',
    lede: '本调研每年开展四次，帮助参与机构及时掌握 CryptoPayScale 网络内的薪酬水平、薪资变动与人员动态——覆盖 HR Tech、金融科技、Web3 及更广泛的数字经济。由于数据按季度收集并统一调整至同一基准日期，参与者对标的是当下的市场，而不是去年调研截止时的市场。',
    takeaway: '所有 CryptoPayScale 市场实践结果均向参与者开放；在任一周期内完整、按时提交数据的机构均可免费获取。',
  },
  coverage: {
    eyebrow: '调研范围',
    title: '调研衡量哪些内容',
    lede: '八大实践领域，按职业层级（分析师至首席专家）收集，并按国家/地区、行业和机构规模细分。',
    practices: {
      salary: {
        title: '基本薪资水平',
        text: '每个基准岗位按子层级划分的市场区间——最小值至最大值、第 25 至第 75 百分位及中位数。',
      },
      bonus: {
        title: '奖金与浮动薪酬',
        text: '实际与目标奖金金额及奖金比例实践，以及现金总薪酬。',
      },
      increases: {
        title: '调薪预算',
        text: '本年度与下一年度的实际及预算整体调薪与绩效调薪。',
      },
      structure: {
        title: '薪酬结构变动',
        text: '薪酬区间与中位值的变动情况——正是更新薪酬结构真正需要的输入。',
      },
      hiring: {
        title: '招聘与人员增长',
        text: '按职位族与地区划分的预期招聘量与人员增长。',
      },
      turnover: {
        title: '人员流失率',
        text: '主动与被动离职率，包括关键岗位中的非预期人才流失。',
      },
      transparency: {
        title: '薪酬透明度准备情况',
        text: '依据欧盟指令的薪酬区间公布、信息披露与薪酬差距报告实践。',
      },
      digitalAssets: {
        title: '数字资产薪酬实践',
        text: '以稳定币和代币计价的薪酬、代币激励，以及发薪频率与区块链偏好。',
      },
    },
  },
  receive: {
    eyebrow: '参与者可获得',
    title: '以实时仪表盘交付结果，而非束之高阁的 PDF',
    benefits: {
      dashboard: {
        lead: 'Summary Dashboard 访问权限',
        text: '：您完成的每个周期均可使用——按子层级的市场区间、按企业加权与按在职人员加权视图，并将贵公司的中位数叠加在市场百分位曲线上。',
      },
      percentile: {
        lead: '按百分位区分的基准',
        text: '：按职业层级（分析师至首席专家），在您选定的目标百分位上，将贵公司的最大值 / 中位数 / 最小值与市场曲线对比。',
      },
      competitiveness: {
        lead: '整体竞争力比率',
        text: '：相对于市场第 50 百分位，以及各层级在职人员分布与市场人数的对比。',
      },
      workbooks: {
        lead: '调薪、结构变动与人员流失结果',
        text: '：以可下载的工作簿形式提供，便于预算规划；在样本阈值允许时按国家/地区、行业和规模细分。',
      },
      methodology: {
        lead: '可审计的方法论',
        text: '：每个数据均可追溯至经过时间调整与标准化的源数据，满足欧盟薪酬透明度指令的证据要求。',
      },
    },
    imageAlt: 'CryptoPayScale Summary Dashboard — 参与者结果视图',
  },
  timing: {
    eyebrow: '2027 年时间安排',
    title: '四个周期，任选其一，或全年保持最新。',
    lede: '每个周期设有六周的数据收集窗口。数据收集结束后约六周，结果将发布至参与者仪表盘。',
    regionLabel: '2027 年调研时间安排',
    columns: {
      edition: '期次',
      collection: '数据收集',
      published: '结果发布',
      status: '状态',
    },
    cycles: {
      q1: {
        edition: '2027 年第一季度版',
        collection: '2027 年 1 月至 2 月中旬',
        published: '2027 年 3 月底',
        status: '报名进行中',
      },
      q2: {
        edition: '2027 年第二季度版',
        collection: '2027 年 4 月至 5 月中旬',
        published: '2027 年 6 月底',
        status: '2027 年 3 月开放',
      },
      q3: {
        edition: '2027 年第三季度版',
        collection: '2027 年 7 月至 8 月中旬',
        published: '2027 年 9 月底',
        status: '2027 年 6 月开放',
      },
      q4: {
        edition: '2027 年第四季度更新',
        collection: '2027 年 10 月至 11 月中旬',
        published: '2027 年 12 月中旬',
        status: '2027 年 9 月开放',
      },
    },
  },
  how: {
    eyebrow: '参与流程',
    title: '一次数据提取，四个步骤，告别调研疲劳',
    steps: {
      register: {
        title: '报名',
        text: '填写下方表格。我们将在两个工作日内确认您的参与资格及所属行业集群。',
      },
      template: {
        title: '获取模板',
        text: '与您的 HRIS 字段匹配的安全提交模板，或通过平台的 Data Ingestion 模块直接上传。',
      },
      validate: {
        title: '提交与验证',
        text: 'AI 岗位匹配以约 70% 的内容相似度将您的岗位映射到基准架构，所有未解决的匹配均经人工复核。',
      },
      access: {
        title: '查看结果',
        text: '周期结果发布后，您的仪表盘即刻解锁。完整、按时提交：免费。部分提交将获得所覆盖国家/地区的结果。',
      },
    },
    confidentiality: {
      aggregated: {
        title: '匿名化与汇总处理',
        text: '结果仅以汇总形式发布，任何单个公司的数据都无法被识别；员工层级记录在导入时即进行假名化处理。',
      },
      thresholds: {
        title: '最低样本阈值',
        text: '参与机构数和在职人员数未达最低要求的细分数据一律不予发布，以保护小众市场和细分岗位中的数据贡献者。',
      },
      ownership: {
        title: '您的数据归您所有',
        text: '提交的数据仅用于生成基准结果。符合反垄断要求的收集规程规范了收集内容与共享方式。',
      },
    },
  },
  participate: {
    eyebrow: '立即参与',
    title: '报名参加下一周期',
    lede: '报名只需两分钟。我们的基准团队将确认您的参与、发送数据模板，并可按需安排简短的入门沟通。',
    clientNoteLead: '已是平台客户？',
    clientNoteText: '您每个周期都会自动收到邀请——直接通过工作区中的 Data Ingestion 提交即可。',
    takeaway: '参与调研的机构无需订阅平台——调研对所有机构开放，完整提交者可免费获得结果。',
  },
  form: {
    title: '参与申请',
    requiredNote: '标有 * 的字段为必填项。',
    fields: {
      firstName: '名字',
      lastName: '姓氏',
      jobTitle: '职位',
      email: '企业邮箱',
      organization: '机构名称',
      country: '国家/地区',
      industry: '行业',
      headcount: '员工人数',
      cycle: '意向周期',
    },
    selectPlaceholder: '请选择…',
    industries: {
      hrTech: 'HR Tech / SaaS',
      fintech: '金融科技',
      web3: 'Web3 / 数字资产',
      professionalServices: '专业服务',
      financialServices: '金融服务',
      technologyOther: '科技 — 其他',
      other: '其他',
    },
    registrationOpenSuffix: '（报名进行中）',
    allCycles: '2027 年全部周期',
    consent:
      '我同意贵方就调研参与事宜与我联系，并理解所提交的数据仅会依照 CryptoPayScale 的保密规程，以匿名化、汇总的形式使用。',
    submit: '提交参与申请 →',
    directPrefix: '或直接发送邮件至：',
    success: {
      title: '申请已准备好 ✓',
      bodyBeforeInbox: '您的邮件应用已打开，参与申请已填写完毕，收件人为 ',
      bodyAfterInbox: '。发送后，我们的基准团队将在两个工作日内回复您。',
      retryPrefix: '邮件应用没有打开？',
      retryLink: '重新打开邮件',
      retryMiddle: '，或直接发送邮件至 ',
      retrySuffix: '。',
      edit: '修改申请',
    },
  },
  finalCta: {
    title: { lead: '最好的基准，是', accent: '有您参与', trail: '的基准。' },
    text: '每一家参与机构都让数据集更加丰富，也将得到更精准的答案。加入下一周期，或先了解承载您结果的平台。',
    primary: '报名参与 →',
    secondary: '打开平台',
  },
};
