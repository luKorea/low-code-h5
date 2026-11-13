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
} from '@arco-design/web-react/icon'
import {
  clearFormSubmissions,
  deleteFormSubmission,
  downloadText,
  exportFormSubmissionsCsv,
  listFormSubmissions,
  saveFormSubmission,
  type FormSubmissionRecord,
} from './storage'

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
  comp: Component
}

export function LogicDataPanel({ visible, onClose, editor, pageTitle }: Props) {
  const [activeTab, setActiveTab] = useState<'data' | 'actions'>('data')
  const [submissions, setSubmissions] = useState<FormSubmissionRecord[]>([])
  const [loading, setLoading] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const list = await listFormSubmissions()
      setSubmissions(list)
    } finally {
      setLoading(false)
    }
  }

  // 扫描当前画布上的交互动作大纲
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
        const actType = action || 'url'
        let desc = ''
        if (actType === 'tel') {
          desc = `拨号呼起: ${attrs['data-tel'] || attrs.href || '未填号码'}`
        } else if (actType === 'copy') {
          desc = `复制剪贴板: "${attrs['data-copy-text'] || '未填'}"`
        } else if (actType === 'scroll') {
          desc = `平滑滚动至: ${attrs['data-scroll-target'] || attrs.href || '未配置'}`
        } else if (actType === 'modal') {
          desc = `营销弹窗: 「${attrs['data-modal-title'] || '通知'}」`
        } else {
          desc = `跳转网页: ${attrs.href || '#'}`
        }
        items.push({
          id: cid,
          name: name === 'a' ? '链接/按钮' : name,
          type: type || tag,
          actionType: actType,
          actionDesc: desc,
          comp,
        })
      } else if (tag === 'form' || type === 'h5-form') {
        items.push({
          id: cid,
          name: 'H5 收集表单',
          type: 'h5-form',
          actionType: 'form',
          actionDesc: `表单提交与数据本地留存 (${attrs.action || '本地校验'})`,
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
    void listFormSubmissions().then((list) => {
      if (active) setSubmissions(list)
    })

    const onFormSubmitted = () => {
      void listFormSubmissions().then((list) => {
        if (active) setSubmissions(list)
      })
    }
    window.addEventListener('h5:form-submitted', onFormSubmitted)
    return () => {
      active = false
      window.removeEventListener('h5:form-submitted', onFormSubmitted)
    }
  }, [visible])

  // 导出 CSV 表格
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

  // 模拟添加一条测试线索
  const handleMockAdd = async () => {
    const mockNames = ['李女士', '陈先生', '王总', '张同学', '林经理']
    const mockMobiles = ['13812345678', '13987654321', '18600008888', '15911223344']
    const mockCities = ['上海', '北京', '广州', '深圳', '杭州']
    const randomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]

    const newRecord = await saveFormSubmission({
      formTitle: '春季焕新活动报名',
      pageTitle: pageTitle || '春季焕新活动页',
      data: {
        姓名: randomItem(mockNames),
        手机号: randomItem(mockMobiles),
        城市: randomItem(mockCities),
        意向: '体验全新春季款',
        阅读协议: '已同意',
      },
    })
    setSubmissions((prev) => [newRecord, ...prev])
    Message.success('已模拟提交一条测试数据，可立即测试导出或查看')
  }

  // 单条删除
  const handleDeleteItem = async (id: string) => {
    await deleteFormSubmission(id)
    setSubmissions((prev) => prev.filter((item) => item.id !== id))
    Message.success('已删除该条记录')
  }

  // 一键清空
  const handleClearAll = async () => {
    await clearFormSubmissions()
    setSubmissions([])
    Message.success('已清空全部表单收集记录')
  }

  // 点击动作定位到画布中的具体组件
  const handleLocateComponent = (comp: Component) => {
    if (!editor || !comp) return
    try {
      editor.select(comp)
      const el = comp.getEl?.()
      el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
      Message.success(`已在画布中选中「${comp.get('name') || comp.get('tagName')}」`)
      onClose()
    } catch {
      /* ignore */
    }
  }

  const columns = [
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      width: 160,
      render: (t: string) => <span style={{ fontSize: 12, color: '#4E5969' }}>{t}</span>,
    },
    {
      title: '所属页面 / 表单',
      dataIndex: 'formTitle',
      width: 170,
      render: (t: string, r: FormSubmissionRecord) => (
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#1D2129' }}>{t || '活动表单'}</div>
          <div style={{ fontSize: 11, color: '#86909C' }}>{r.pageTitle}</div>
        </div>
      ),
    },
    {
      title: '收集数据明细',
      dataIndex: 'data',
      render: (data: Record<string, string>) => {
        const entries = Object.entries(data || {})
        if (entries.length === 0) return <span style={{ color: '#C9CDD4' }}>空数据</span>
        return (
          <Space wrap size={6}>
            {entries.map(([k, v]) => (
              <Tag key={k} color="arcoblue" style={{ fontSize: 11, padding: '0 6px' }}>
                <strong>{k}:</strong> {String(v)}
              </Tag>
            ))}
          </Space>
        )
      },
    },
    {
      title: '操作',
      width: 80,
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
      width: 140,
      render: (name: string, r: ActionItem) => (
        <div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{name}</div>
          <div style={{ fontSize: 11, color: '#86909C' }}>ID: #{r.id}</div>
        </div>
      ),
    },
    {
      title: '触发动作类型',
      dataIndex: 'actionType',
      width: 140,
      render: (type: string) => {
        const map: Record<string, { label: string; color: string }> = {
          url: { label: '网页跳转', color: 'blue' },
          tel: { label: '拨打电话', color: 'green' },
          copy: { label: '复制文案', color: 'orange' },
          scroll: { label: '平滑滚动', color: 'purple' },
          modal: { label: '营销弹窗', color: 'red' },
          form: { label: '表单收集', color: 'cyan' },
        }
        const item = map[type] || { label: type, color: 'gray' }
        return <Tag color={item.color}>{item.label}</Tag>
      },
    },
    {
      title: '动作响应行为',
      dataIndex: 'actionDesc',
      render: (desc: string) => (
        <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#1D2129' }}>{desc}</span>
      ),
    },
    {
      title: '画布定位',
      width: 100,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#1D2129' }}>逻辑与数据面板</span>
          <Tag color="green" icon={<IconCheckCircle />} size="small">
            本地闭环运行中
          </Tag>
        </div>
      }
      visible={visible}
      onCancel={onClose}
      footer={null}
      style={{ width: 840, maxWidth: '94vw' }}
      unmountOnExit
      alignCenter
      maskClosable
      focusLock={false}
      autoFocus={false}
    >
      <Tabs activeTab={activeTab} onChange={(k) => setActiveTab(k as typeof activeTab)}>
        {/* Tab 1: 表单数据收集 */}
        <TabPane
          key="data"
          title={
            <span>
              <IconList style={{ marginRight: 6 }} />
              表单收集数据 ({submissions.length})
            </span>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: '#F7F8FA',
                borderRadius: 8,
                border: '1px solid #E5E6EB',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div>
                  <span style={{ fontSize: 12, color: '#86909C' }}>累计线索数：</span>
                  <strong style={{ fontSize: 16, color: '#165DFF', marginLeft: 4 }}>
                    {submissions.length}
                  </strong>
                </div>
                {submissions.length > 0 && (
                  <div style={{ fontSize: 12, color: '#86909C' }}>
                    最近提交：{submissions[0]?.submittedAt}
                  </div>
                )}
              </div>
              <Space size={8}>
                <Button size="small" icon={<IconRefresh />} onClick={loadData}>
                  刷新
                </Button>
                <Button
                  size="small"
                  type="outline"
                  icon={<IconPlus />}
                  onClick={handleMockAdd}
                  title="生成一条模拟线索便于验证闭环"
                >
                  模拟提交测试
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
              <div
                style={{
                  padding: '48px 16px',
                  textAlign: 'center',
                  background: '#FFFFFF',
                  border: '1px solid #E5E6EB',
                  borderRadius: 8,
                }}
              >
                <Empty description="暂无表单提交数据。可以在预览页中填写并提交表单，或点击上方「模拟提交测试」快速体验！" />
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

        {/* Tab 2: 交互动作大纲 */}
        <TabPane
          key="actions"
          title={
            <span>
              <IconThunderbolt style={{ marginRight: 6 }} />
              页面交互动作 ({actionList.length})
            </span>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              自动解析当前页面配置了交互逻辑的组件（电话呼起、文案复制、锚点滚动、营销弹窗等），点击「定位」可在画布快速选中编辑。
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
