import { useEffect, useMemo, useState } from 'react'
import type { Component, Editor } from 'grapesjs'
import {
  Modal,
  Tabs,
  Table,
  Button,
  Space,
  Popconfirm,
  Message,
  Tag,
  Empty,
  Typography,
} from '@arco-design/web-react'
import {
  IconList,
  IconThunderbolt,
  IconDownload,
  IconDelete,
  IconPlus,
  IconRefresh,
  IconLocation,
  IconCheckCircle,
  IconExclamationCircle,
} from '@arco-design/web-react/icon'
import {
  clearFormSubmissions,
  deleteFormSubmission,
  downloadText,
  exportFormSubmissionsCsv,
  listFormSubmissions,
  mergeFormSubmissions,
  saveFormSubmission,
  type FormSubmissionRecord,
} from '@/grapes/persistence/storage'
import {
  clearServerSubmissions,
  fetchServerSubmissions,
  getServerPageBinding,
} from '@/grapes/persistence/serverPages'

const TabPane = Tabs.TabPane

type Props = {
  visible: boolean
  onClose: () => void
  editor: Editor | null
  pageTitle: string
}

type ActionItem = {
  id: string
  name: string
  type: string
  actionType: string
  actionDesc: string
  healthOk: boolean
  healthNote: string
  comp: Component
}

function checkSelectorExistsInCanvas(editor: Editor, selector: string): boolean {
  const sel = selector.trim()
  if (!sel || sel === '#') return false
  try {
    const doc = editor.Canvas.getDocument()
    if (!doc) return true
    return !!doc.querySelector(sel)
  } catch {
    return false
  }
}

export function LogicDataPanel({ visible, onClose, editor, pageTitle }: Props) {
  const [activeTab, setActiveTab] = useState<'data' | 'actions'>('data')
  const [submissions, setSubmissions] = useState<FormSubmissionRecord[]>([])
  const [loading, setLoading] = useState(false)

  const serverBinding = visible ? getServerPageBinding(pageTitle) : null

  const fetchCombined = async () => {
    const binding = getServerPageBinding(pageTitle)
    const [localList, remoteList] = await Promise.all([
      listFormSubmissions(),
      binding?.id ? fetchServerSubmissions(binding.id) : Promise.resolve([]),
    ])
    return mergeFormSubmissions(remoteList, localList)
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const list = await fetchCombined()
      setSubmissions(list)
    } finally {
      setLoading(false)
    }
  }

  // 扫描当前画布上的交互动作大纲 + 锚点目标有效性健康体检
  const actionList = useMemo<ActionItem[]>(() => {
    if (!visible || !editor) return []
    const wrapper = editor.getWrapper()
    if (!wrapper) return []
    const items: ActionItem[] = []

    const walk = (comp: Component) => {
      const tag = String(comp.get('tagName') || '').toLowerCase()
      const type = String(comp.get('type') || '')
      const attrs = comp.getAttributes() || {}
      const action = attrs['data-h5-action']
      const name = String(comp.get('name') || comp.get('tagName') || '组件')
      const cid = comp.getId()

      if (action || tag === 'a' || type === 'h5-button' || type === 'link') {
        const href = String(attrs.href || '')
        const actType = action || (href.startsWith('#') && href.length > 1 ? 'scroll' : 'url')
        let desc = ''
        let healthOk = true
        let healthNote = '就绪'

        if (actType === 'tel') {
          const tel = attrs['data-tel'] || href.replace(/^tel:/, '')
          desc = `拨号呼起: ${tel || '未填号码'}`
          if (!tel) {
            healthOk = false
            healthNote = '未配置电话'
          }
        } else if (actType === 'copy') {
          const txt = attrs['data-copy-text'] || ''
          desc = `复制剪贴板: "${txt || '未填'}"`
          if (!txt) {
            healthOk = false
            healthNote = '复制内容为空'
          }
        } else if (actType === 'scroll') {
          const targetSel = String(attrs['data-scroll-target'] || href || '')
          desc = `滚动定位: ${targetSel || '未配置'}`
          if (!checkSelectorExistsInCanvas(editor, targetSel)) {
            healthOk = false
            healthNote = '目标锚点不存在'
          }
        } else if (actType === 'modal') {
          desc = `营销弹窗: 「${attrs['data-modal-title'] || '通知'}」`
        } else {
          desc = `跳转链接: ${href || '#'}`
          if (!href || href === '#') {
            healthOk = false
            healthNote = '空链接 #'
          }
        }

        items.push({
          id: cid,
          name: name === 'a' ? '链接/按钮' : name,
          type: type || tag,
          actionType: actType,
          actionDesc: desc,
          healthOk,
          healthNote,
          comp,
        })
      } else if (tag === 'form' || type === 'h5-form') {
        items.push({
          id: cid,
          name: 'H5 收集表单',
          type: 'h5-form',
          actionType: 'form',
          actionDesc: `必填拦截 + 本地收集 (${attrs.action && attrs.action !== '#' ? attrs.action : '本地存储'})`,
          healthOk: true,
          healthNote: '闭环就绪',
          comp,
        })
      }

      comp.components?.().forEach?.((c: Component) => walk(c))
    }

    walk(wrapper)
    return items
  }, [visible, editor])

  useEffect(() => {
    if (!visible) return
    let active = true
    const syncAll = async () => {
      const binding = getServerPageBinding(pageTitle)
      const [localList, remoteList] = await Promise.all([
        listFormSubmissions(),
        binding?.id ? fetchServerSubmissions(binding.id) : Promise.resolve([]),
      ])
      if (active) {
        setSubmissions(mergeFormSubmissions(remoteList, localList))
      }
    }
    void syncAll()

    const onFormSubmitted = () => {
      void syncAll()
    }
    window.addEventListener('h5:form-submitted', onFormSubmitted)
    return () => {
      active = false
      window.removeEventListener('h5:form-submitted', onFormSubmitted)
    }
  }, [visible, pageTitle])

  const handleExportCsv = () => {
    if (submissions.length === 0) {
      Message.warning('暂无表单收集数据可导出')
      return
    }
    const csvContent = exportFormSubmissionsCsv(submissions)
    const filename = `H5表单线索导出_${new Date().toISOString().slice(0, 10)}.csv`
    downloadText(filename, csvContent, 'text/csv;charset=utf-8;')
    Message.success('已导出 CSV 表格，可使用 Excel 直接打开')
  }

  const handleMockAdd = async () => {
    const mockNames = ['李女士', '陈先生', '王总', '张同学', '林经理']
    const mockMobiles = ['13812345678', '13987654321', '18600008888', '15911223344']
    const mockCities = ['上海', '北京', '广州', '深圳', '杭州']
    const randomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

    const newRecord = await saveFormSubmission({
      formTitle: `${pageTitle || '活动页'}报名表`,
      pageTitle: pageTitle || '活动页',
      data: {
        姓名: randomItem(mockNames),
        手机号: randomItem(mockMobiles),
        城市: randomItem(mockCities),
        阅读协议: '已同意',
      },
    })
    setSubmissions((prev) => [newRecord, ...prev])
    window.dispatchEvent(new CustomEvent('h5:form-submitted', { detail: newRecord }))
    Message.success('已生成一条模拟线索记录')
  }

  const handleDeleteItem = async (id: string) => {
    await deleteFormSubmission(id)
    setSubmissions((prev) => prev.filter((item) => item.id !== id))
    window.dispatchEvent(new CustomEvent('h5:form-submitted'))
    Message.success('已删除该条记录')
  }

  const handleClearAll = async () => {
    const binding = getServerPageBinding(pageTitle)
    await Promise.all([
      clearFormSubmissions(),
      binding?.id && binding.editToken
        ? clearServerSubmissions(binding.id, binding.editToken)
        : Promise.resolve(true),
    ])
    setSubmissions([])
    window.dispatchEvent(new CustomEvent('h5:form-submitted'))
    Message.success('已清空全部表单收集记录')
  }

  const handleLocateComponent = (comp: Component) => {
    if (!editor || !comp) return
    try {
      editor.select(comp)
      comp.getEl?.()?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
      Message.success(`已在画布中定位选中「${comp.get('name') || comp.get('tagName')}」`)
      onClose()
    } catch {
      /* ignore */
    }
  }

  const brokenCount = actionList.filter((a) => !a.healthOk).length

  const columns = [
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      width: 158,
      render: (t: string) => <span className="logic-mono-muted">{t}</span>,
    },
    {
      title: '所属页面 / 表单',
      dataIndex: 'formTitle',
      width: 170,
      render: (t: string, r: FormSubmissionRecord) => (
        <div>
          <div className="logic-cell-title">{t || '活动表单'}</div>
          <div className="logic-cell-sub">{r.pageTitle}</div>
        </div>
      ),
    },
    {
      title: '收集数据明细',
      dataIndex: 'data',
      render: (data: Record<string, string>) => {
        const entries = Object.entries(data || {})
        if (entries.length === 0) return <span className="logic-cell-sub">空数据</span>
        return (
          <Space wrap size={6}>
            {entries.map(([k, v]) => (
              <Tag key={k} color="arcoblue" size="small">
                <strong>{k}:</strong> {String(v)}
              </Tag>
            ))}
          </Space>
        )
      },
    },
    {
      title: '操作',
      width: 72,
      render: (_: unknown, r: FormSubmissionRecord) => (
        <Popconfirm title="确定删除此条数据吗？" onOk={() => handleDeleteItem(r.id)}>
          <Button type="text" status="danger" size="mini" icon={<IconDelete />} />
        </Popconfirm>
      ),
    },
  ]

  const actionColumns = [
    {
      title: '组件名称',
      dataIndex: 'name',
      width: 136,
      render: (name: string, r: ActionItem) => (
        <div>
          <div className="logic-cell-title">{name}</div>
          <div className="logic-cell-sub">#{r.id}</div>
        </div>
      ),
    },
    {
      title: '动作类型',
      dataIndex: 'actionType',
      width: 112,
      render: (type: string) => {
        const map: Record<string, { label: string; color: string }> = {
          url: { label: '网页跳转', color: 'blue' },
          tel: { label: '拨打电话', color: 'green' },
          copy: { label: '复制文案', color: 'orange' },
          scroll: { label: '锚点滚动', color: 'purple' },
          modal: { label: '营销弹窗', color: 'red' },
          form: { label: '表单收集', color: 'cyan' },
        }
        const item = map[type] || { label: type, color: 'gray' }
        return <Tag color={item.color} size="small">{item.label}</Tag>
      },
    },
    {
      title: '响应目标',
      dataIndex: 'actionDesc',
      render: (desc: string) => <span className="logic-mono-text">{desc}</span>,
    },
    {
      title: '健康体检',
      dataIndex: 'healthOk',
      width: 132,
      render: (_: unknown, r: ActionItem) =>
        r.healthOk ? (
          <Tag color="green" size="small" icon={<IconCheckCircle />}>
            {r.healthNote}
          </Tag>
        ) : (
          <Tag color="orangered" size="small" icon={<IconExclamationCircle />}>
            {r.healthNote}
          </Tag>
        ),
    },
    {
      title: '定位',
      width: 84,
      render: (_: unknown, r: ActionItem) => (
        <Button
          type="primary"
          size="mini"
          icon={<IconLocation />}
          onClick={() => handleLocateComponent(r.comp)}
        >
          定位
        </Button>
      ),
    },
  ]

  return (
    <Modal
      title={
        <div className="studio-modal-title">
          <IconThunderbolt className="studio-modal-title__icon" />
          <span>表单线索池与页面交互体检</span>
          <Tag color="green" icon={<IconCheckCircle />} size="small">
            {serverBinding?.id ? `云端回流已连接 · ID ${serverBinding.id}` : '本地闭环就绪'}
          </Tag>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 880, maxWidth: '94vw' }}
      unmountOnExit
      alignCenter
      maskClosable
      focusLock={false}
      autoFocus={false}
    >
      <Tabs activeTab={activeTab} onChange={(k) => setActiveTab(k as typeof activeTab)}>
        <TabPane
          key="data"
          title={
            <span>
              <IconList style={{ marginRight: 6 }} />
              表单收集数据 ({submissions.length})
            </span>
          }
        >
          <div className="logic-panel-stack">
            <div className="logic-toolbar">
              <div className="logic-toolbar__stats">
                <span>
                  累计线索：<strong>{submissions.length}</strong>
                </span>
                {submissions.length > 0 && (
                  <span className="logic-cell-sub">最近：{submissions[0]?.submittedAt}</span>
                )}
              </div>
              <Space size={8}>
                <Button size="small" icon={<IconRefresh />} onClick={loadData}>
                  刷新
                </Button>
                <Button size="small" type="outline" icon={<IconPlus />} onClick={handleMockAdd}>
                  模拟一条线索
                </Button>
                <Button
                  size="small"
                  type="primary"
                  icon={<IconDownload />}
                  disabled={submissions.length === 0}
                  onClick={handleExportCsv}
                >
                  导出 CSV (Excel)
                </Button>
                {submissions.length > 0 && (
                  <Popconfirm title="确认清空所有已收集的数据？" onOk={handleClearAll}>
                    <Button size="small" status="danger" icon={<IconDelete />}>
                      清空
                    </Button>
                  </Popconfirm>
                )}
              </Space>
            </div>

            {submissions.length === 0 ? (
              <div className="logic-empty-box">
                <Empty description="暂无线索记录。可在预览页填写表单提交，或点击上方「模拟一条线索」体验 CSV 导出闭环。" />
              </div>
            ) : (
              <Table
                rowKey="id"
                loading={loading}
                columns={columns}
                data={submissions}
                pagination={{ pageSize: 6, sizeCanChange: false }}
                border={{ cell: true }}
                size="small"
              />
            )}
          </div>
        </TabPane>

        <TabPane
          key="actions"
          title={
            <span>
              <IconThunderbolt style={{ marginRight: 6 }} />
              交互动作体检 ({actionList.length})
              {brokenCount > 0 && (
                <Tag color="orangered" size="small" style={{ marginLeft: 6 }}>
                  {brokenCount} 待完善
                </Tag>
              )}
            </span>
          }
        >
          <div className="logic-panel-stack">
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              自动扫描全页按钮、导航与表单交互，并校验锚点选择器是否存在于当前画布，防止空链接或断链上线：
            </Typography.Text>
            {actionList.length === 0 ? (
              <Empty description="当前画布中暂无带交互动作的按钮或表单组件" />
            ) : (
              <Table
                rowKey="id"
                columns={actionColumns}
                data={actionList}
                pagination={{ pageSize: 6, sizeCanChange: false }}
                border={{ cell: true }}
                size="small"
              />
            )}
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  )
}
