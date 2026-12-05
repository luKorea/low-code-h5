import { Modal, Typography, Table, Tag } from '@arco-design/web-react'
import { IconThunderbolt } from '@arco-design/web-react/icon'

type Props = {
  visible: boolean
  onClose: () => void
}

const SHORTCUTS = [
  {
    key: '0',
    category: '效率中枢',
    action: '呼出全局命令面板',
    mac: '⌘ + K',
    win: 'Ctrl + K',
    desc: '秒级检索模板、插入物料、切换视口与主题',
  },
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
    action: '撤销上一步 (Undo)',
    mac: '⌘ + Z',
    win: 'Ctrl + Z',
    desc: '撤销最近一次的添加、移动或样式变更',
  },
  {
    key: '3',
    category: '画布操作',
    action: '重做下一步 (Redo)',
    mac: '⌘ + ⇧ + Z',
    win: 'Ctrl + Y',
    desc: '恢复最近一次撤销的操作',
  },
  {
    key: '4',
    category: '画布缩放',
    action: '自由无级缩放画布',
    mac: '⌘ + 滚轮',
    win: 'Ctrl + 滚轮',
    desc: '在 45%–150% 区间自由缩放当前设备视口',
  },
  {
    key: '5',
    category: '组件编辑',
    action: '快速克隆选中组件',
    mac: '⌘ + D',
    win: 'Ctrl + D',
    desc: '在当前组件正下方复制一个相同实例',
  },
  {
    key: '6',
    category: '组件编辑',
    action: '删除当前选中组件',
    mac: 'Delete / ⌫',
    win: 'Backspace',
    desc: '移除画布内当前高亮选中的组件元素',
  },
  {
    key: '7',
    category: '样式编写',
    action: 'CSS 样式立即生效',
    mac: '⌘ + Enter',
    win: 'Ctrl + Enter',
    desc: '在右侧样式代码框中直接应用当前规则',
  },
]

export function KeyboardShortcutsModal({ visible, onClose }: Props) {
  const columns = [
    {
      title: '操作类别',
      dataIndex: 'category',
      width: 96,
      render: (cat: string) => (
        <Tag size="small" color={cat === '效率中枢' ? 'purple' : 'arcoblue'}>
          {cat}
        </Tag>
      ),
    },
    {
      title: '功能说明',
      dataIndex: 'action',
      width: 158,
      render: (act: string) => <span className="shortcut-action-title">{act}</span>,
    },
    {
      title: 'macOS',
      dataIndex: 'mac',
      width: 118,
      render: (k: string) => <kbd className="shortcut-kbd shortcut-kbd--mac">{k}</kbd>,
    },
    {
      title: 'Windows',
      dataIndex: 'win',
      width: 118,
      render: (k: string) => <kbd className="shortcut-kbd">{k}</kbd>,
    },
    {
      title: '效果说明',
      dataIndex: 'desc',
      render: (desc: string) => <Typography.Text type="secondary">{desc}</Typography.Text>,
    },
  ]

  return (
    <Modal
      title={
        <div className="studio-modal-title">
          <IconThunderbolt style={{ color: '#FF7D00', fontSize: 17 }} />
          <span>键盘快捷键指南</span>
        </div>
      }
      visible={visible}
      onOk={onClose}
      onCancel={onClose}
      footer={null}
      style={{ width: 740, maxWidth: '94vw' }}
      unmountOnExit
      alignCenter
    >
      <div style={{ marginBottom: 12 }}>
        <Typography.Paragraph type="secondary" style={{ margin: 0, fontSize: 12.5 }}>
          熟练搭配键盘快捷键与画布右键菜单，可显著提升多端活动页与数据大屏的搭建效率：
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
