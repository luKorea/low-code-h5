import { describe, expect, it } from 'vitest'
import {
  SECTOR_ZH,
  STYLE_PROP_ZH,
  ZH_ASSET_MANAGER,
  ZH_DOM_COMPONENTS_NAMES,
  ZH_SELECTOR_MANAGER,
  mergeZhMessages,
} from './zh'

describe('zh 文案单一数据源', () => {
  it('mergeZhMessages 保留 grapesjs 自带文案并覆盖业务项', () => {
    const base = {
      assetManager: { upload: 'Upload' },
      styleManager: { empty: 'Select an element' },
      domComponents: { names: { text: 'Text', wrapper: 'Wrapper' } },
    }
    const merged = mergeZhMessages(base)
    // 保留 base 独有 key
    expect(merged.assetManager).toMatchObject({ upload: 'Upload', ...ZH_ASSET_MANAGER })
    // 覆盖默认值
    expect(merged.styleManager).toMatchObject({ empty: '请先在画布中选择一个元素' })
    // domComponents.names 深合并，业务中文覆盖默认值
    expect(merged.domComponents.names).toMatchObject({
      text: '文字',
      wrapper: '页面',
    })
  })

  it('selectorManager 提供类名/状态中文', () => {
    expect(ZH_SELECTOR_MANAGER.label).toBe('类名')
    expect(ZH_SELECTOR_MANAGER.states.hover).toBe('悬停')
  })

  it('sector / property 中文映射覆盖完整', () => {
    expect(SECTOR_ZH.General).toBe('间距')
    expect(SECTOR_ZH.flex).toBe('弹性布局')
    expect(STYLE_PROP_ZH['margin-top']).toBe('上')
    expect(STYLE_PROP_ZH['padding-left-sub']).toBe('左')
    expect(STYLE_PROP_ZH['border-top-right-radius']).toBe('右上')
    expect(ZH_DOM_COMPONENTS_NAMES.wrapper).toBe('页面')
  })
})
