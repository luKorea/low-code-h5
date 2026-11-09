/**
 * 中文界面文案的单一数据源。
 *
 * 之前 i18n 中文映射在 GrapesEditor 里维护了三份：
 *  - init 时的 i18n.messages 配置
 *  - 运行时 lockZh() 再 addMessages 一遍
 *  - sectorZh / propZh 用于重命名 StyleManager 的 sector / property 名称
 * 现在统一从这里取值，改文案只动这一个文件。
 */

export const ZH_ASSET_MANAGER = {
  addButton: '添加图片',
  inputPlh: '粘贴图片 URL，例如 https://…',
  modalTitle: '选择图片',
  uploadTitle: '点击或拖拽图片到此处上传',
}

export const ZH_SELECTOR_MANAGER = {
  label: '类名',
  selected: '已选',
  emptyState: '- 状态 -',
  states: {
    hover: '悬停',
    active: '点击',
    'nth-of-type(2n)': '奇偶',
  },
}

export const ZH_STYLE_MANAGER = {
  empty: '请先在画布中选择一个元素',
  layer: '层级',
  fileButton: '图片',
  sectors: {
    general: '间距',
    layout: '定位',
    typography: '字体',
    decorations: '边框',
    extra: '其他',
    flex: '弹性布局',
    dimension: '尺寸',
  },
  properties: {
    float: '浮动',
    display: '显示',
    position: '定位',
    top: '上',
    right: '右',
    left: '左',
    bottom: '下',
    width: '宽度',
    height: '高度',
    'max-width': '最大宽度',
    'min-height': '最小高度',
    margin: '外边距',
    'margin-top': '上',
    'margin-right': '右',
    'margin-bottom': '下',
    'margin-left': '左',
    'margin-top-sub': '上',
    'margin-right-sub': '右',
    'margin-bottom-sub': '下',
    'margin-left-sub': '左',
    padding: '内边距',
    'padding-top': '上',
    'padding-right': '右',
    'padding-bottom': '下',
    'padding-left': '左',
    'padding-top-sub': '上',
    'padding-right-sub': '右',
    'padding-bottom-sub': '下',
    'padding-left-sub': '左',
    'border-top-left-radius': '左上',
    'border-top-right-radius': '右上',
    'border-bottom-right-radius': '右下',
    'border-bottom-left-radius': '左下',
    'border-top-left-radius-sub': '左上',
    'border-top-right-radius-sub': '右上',
    'border-bottom-right-radius-sub': '右下',
    'border-bottom-left-radius-sub': '左下',
    'border-width': '边框宽度',
    'border-style': '边框样式',
    'border-color': '边框颜色',
    'border-width-sub': '宽度',
    'border-style-sub': '样式',
    'border-color-sub': '颜色',
    'font-family': '字体',
    'font-size': '字号',
    'font-weight': '字重',
    'letter-spacing': '字距',
    color: '颜色',
    'line-height': '行高',
    'text-align': '对齐',
    'text-shadow': '文字阴影',
    'background-color': '背景色',
    background: '背景',
    'border-radius': '圆角',
    border: '边框',
    'box-shadow': '阴影',
    opacity: '透明度',
    transition: '过渡',
    transform: '变换',
    'flex-direction': '主轴方向',
    'flex-wrap': '换行',
    'justify-content': '主轴对齐',
    'align-items': '交叉轴对齐',
    'align-content': '多行对齐',
    order: '顺序',
    'flex-basis': '基准',
    'flex-grow': '放大',
    'flex-shrink': '缩小',
    'align-self': '自身对齐',
  },
}

export const ZH_TRAIT_MANAGER = {
  empty: '请先选择一个组件以编辑属性',
  label: '组件属性',
}

export const ZH_DOM_COMPONENTS_NAMES = {
  '': '盒子',
  wrapper: '页面',
  text: '文字',
  comment: '注释',
  image: '图片',
  video: '视频',
  label: '标签',
  link: '链接',
  map: '地图',
  table: '表格',
  row: '行',
  cell: '单元格',
  tbody: '表体',
  thead: '表头',
  tfoot: '表尾',
}

/**
 * 把 grapesjs 自带的 zh locale 与业务覆盖文案深度合并，
 * 结果直接作为 i18n.messages.zh。
 */
export function mergeZhMessages(base: Record<string, unknown>) {
  const baseDom = base.domComponents as { names?: object } | undefined
  return {
    ...base,
    assetManager: { ...(base.assetManager as object || {}), ...ZH_ASSET_MANAGER },
    selectorManager: { ...(base.selectorManager as object || {}), ...ZH_SELECTOR_MANAGER },
    styleManager: { ...(base.styleManager as object || {}), ...ZH_STYLE_MANAGER },
    traitManager: { ...(base.traitManager as object || {}), ...ZH_TRAIT_MANAGER },
    domComponents: {
      ...(base.domComponents as object || {}),
      names: { ...(baseDom?.names || {}), ...ZH_DOM_COMPONENTS_NAMES },
    },
  }
}

/**
 * sector 的 name / id 到中文名。
 * StyleManager 渲染时可能不经过 i18n 重命名，这里兜底直接 setName。
 */
export const SECTOR_ZH: Record<string, string> = {
  General: '间距',
  general: '间距',
  Flex: '弹性布局',
  flex: '弹性布局',
  Dimension: '尺寸',
  dimension: '尺寸',
  Typography: '字体',
  typography: '字体',
  Decorations: '边框',
  decorations: '边框',
  Extra: '其他',
  extra: '其他',
  Layout: '定位',
  layout: '定位',
}

/**
 * 用于把 StyleManager property 的 name 重写成中文。
 * 覆盖「四向」margin/padding/圆角里子输入框的短标签。
 */
export const STYLE_PROP_ZH: Record<string, string> = {
  'margin-top': '上',
  'margin-right': '右',
  'margin-bottom': '下',
  'margin-left': '左',
  'margin-top-sub': '上',
  'margin-right-sub': '右',
  'margin-bottom-sub': '下',
  'margin-left-sub': '左',
  'padding-top': '上',
  'padding-right': '右',
  'padding-bottom': '下',
  'padding-left': '左',
  'padding-top-sub': '上',
  'padding-right-sub': '右',
  'padding-bottom-sub': '下',
  'padding-left-sub': '左',
  'border-top-left-radius': '左上',
  'border-top-right-radius': '右上',
  'border-bottom-right-radius': '右下',
  'border-bottom-left-radius': '左下',
  'border-top-left-radius-sub': '左上',
  'border-top-right-radius-sub': '右上',
  'border-bottom-right-radius-sub': '右下',
  'border-bottom-left-radius-sub': '左下',
}
