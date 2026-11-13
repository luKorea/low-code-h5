import { Modal, Typography, Table, Tag } from '@arco-design/web-react'
import { IconThunderbolt } from '@arco-design/web-react/icon'

type Props = {
  visible: boolean
  onClose: () => void
}

const SHORTCUTS = [
  {
    key: '1',
    category: '画布操作',
    action: '保存当前页面与工程',
    mac: '⌘ + S',
    win: 'Ctrl + S',
    desc: '即时持久化到浏览器本地，防止数据丢失',
  },
  {
    key: '2',
    category: '画布操作',
    action: '撤销上一步操作 (Undo)',
    mac: '⌘ + Z',
    win: 'Ctrl + Z',
    desc: '撤销最近一次的添加、移动或样式变更',
  },
  {
    key: '3',
    category: '画布操作',
    action: '重做下一步操作 (Redo)',
    mac: '⌘ + ⇧ + Z',
    win: 'Ctrl + Y',
    desc: '恢复最近一次撤销的操作',
  },
  {
    key: '4',
    category: '组件编辑',
    action: '删除当前选中组件',
    mac: 'Delete / ⌫',
    win: 'Del / Backspace',
    desc: '移除当前正在高亮选中的组件元素',
  },
  {
    key: '5',
    category: '组件编辑',
    action: '快速复制并克隆',
    mac: '⌘ + D',
    win: 'Ctrl + D',
    desc: '在当前位置下方快速复制一个相同的组件',
  },
  {
    key: '6',
    category: '样式编写',
    action: 'CSS 样式立即应用',
    mac: '⌘ + Enter',
    win: 'Ctrl + Enter',
    desc: '在右侧样式编辑器中直接执行代码生效',
  },
  {
    key: '7',
    category: '通用操作',
    action: '取消选中 / 退出焦点',
    mac: 'Esc',
    win: 'Esc',
    desc: '取消画布内当前高亮选中的组件',
  },
]

export function KeyboardShortcutsModal({ visible, onClose }: Props) {
  const columns = [
    {
      title: '操作类别',
      dataIndex: 'category',
      width: 100,
      render: (cat: string) => <Tag color="arcoblue">{cat}</Tag>,
    },
    {
      title: '功能说明',
      dataIndex: 'action',
      width: 170,
      render: (act: string) => <span style={{ fontWeight: 600, color: '#1D2129' }}>{act}</span>,
    },
    {
      title: 'macOS 快捷键',
      dataIndex: 'mac',
      width: 130,
      render: (k: string) => (
        <span
          style={{
            background: '#F2F3F5',
            padding: '2px 8px',
            borderRadius: 4,
            fontFamily: 'monospace',
            fontWeight: 700,
            color: '#165DFF',
            border: '1px solid #E5E6EB',
          }}
        >
          {k}
        </span>
      ),
    },
    {
      title: 'Windows 快捷键',
      dataIndex: 'win',
      width: 130,
      render: (k: string) => (
        <span
          style={{
            background: '#F2F3F5',
            padding: '2px 8px',
            borderRadius: 4,
            fontFamily: 'monospace',
            fontWeight: 600,
            color: '#4E5969',
            border: '1px solid #E5E6EB',
          }}
        >
          {k}
        </span>
      ),
    },
    {
      title: '效果提示',
      dataIndex: 'desc',
      render: (desc: string) => <Typography.Text type="secondary">{desc}</Typography.Text>,
    },
  ]

  return (
    <Modal
      title={
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
          <IconThunderbolt style={{ color: '#FF7D00' }} />
          快捷键使用秘籍
        </span>
      }
      visible={visible}
      onOk={onClose}
      onCancel={onClose}
      footer={null}
      style={{ width: 720 }}
    >
      <div style={{ marginBottom: 14 }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0, fontSize: 13 }}>
          掌握以下高效键盘快捷键，大幅提升低代码 H5 页面的搭建、排版与样式调优效率：
        </Typography.Paragraph>
      </div>
      <Table
        data={SHORTCUTS}
        columns={columns}
        rowKey="key"
        pagination={false}
        size="small"
        border={{ cell: true }}
      />
    </Modal>
  )
}
