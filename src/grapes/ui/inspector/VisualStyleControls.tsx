import { useEffect, useReducer } from 'react'
import type { Editor } from 'grapesjs'
import { Slider, Tooltip } from '@arco-design/web-react'

type Props = {
  editor: Editor | null
  ready: boolean
}

const GRADIENT_PRESETS = [
  { name: '纯白卡片', value: '#ffffff' },
  { name: '浅云灰底', value: '#F8FAFC' },
  { name: '科技流光蓝', value: 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)' },
  { name: '大促炽热红', value: 'linear-gradient(135deg, #B91C1C 0%, #EF4444 100%)' },
  { name: '黑金尊享', value: 'linear-gradient(135deg, #18181B 0%, #3F3F46 100%)' },
  { name: '极客魅影紫', value: 'linear-gradient(135deg, #4338CA 0%, #8B5CF6 100%)' },
  { name: '森系鲜果绿', value: 'linear-gradient(135deg, #15803D 0%, #22C55E 100%)' },
  { name: '活力暖阳橙', value: 'linear-gradient(135deg, #EA580C 0%, #FBBF24 100%)' },
]

const SHADOW_PRESETS = [
  { label: '无', value: 'none' },
  { label: '轻柔', value: '0 2px 8px rgba(15, 23, 42, 0.06)' },
  { label: '立体', value: '0 8px 24px rgba(15, 23, 42, 0.12)' },
  { label: '品牌光', value: '0 8px 22px rgba(22, 93, 255, 0.22)' },
]

function parsePx(raw: string | undefined, fallback = 0): number {
  if (!raw) return fallback
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) ? n : fallback
}

function normalizeHexColor(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback
  const trimmed = raw.trim()
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`
  }
  return fallback
}

/**
 * 零代码可视化样式 GUI 控制器：
 * 让非技术运营同学无需手写 CSS 即可直观调节内外边距、圆角、背景色/渐变、阴影与文字字号对齐，
 * 所有改动实时写回选中组件模型并与下方 CodeMirror 6 编辑器双向同步。
 */
export function VisualStyleControls({ editor, ready }: Props) {
  const [, bump] = useReducer((n: number) => n + 1, 0)

  useEffect(() => {
    if (!editor || !ready) return
    const events = ['component:selected', 'component:deselected', 'component:styleUpdate', 'style:change']
    events.forEach((ev) => editor.on(ev, bump))
    return () => {
      events.forEach((ev) => editor.off(ev, bump))
    }
  }, [editor, ready])

  const sel = editor?.getSelected()
  if (!editor || !ready || !sel) return null

  const style = (sel.getStyle() || {}) as Record<string, string>
  const padVal = parsePx(style.padding || style['padding-top'], 0)
  const marginY = parsePx(style['margin-top'] || style.margin, 0)
  const radiusVal = parsePx(style['border-radius'], 0)
  const fontSizeVal = parsePx(style['font-size'], 14)
  const textAlign = style['text-align'] || 'left'
  const fontWeight = style['font-weight'] || '400'
  const textColor = normalizeHexColor(style.color, '#0f172a')
  const bgColor = normalizeHexColor(style['background-color'] || style.background, '#ffffff')

  const updateStyle = (patch: Record<string, string>) => {
    sel.addStyle(patch)
    ;(editor as unknown as { trigger: (ev: string, ...args: unknown[]) => void }).trigger(
      'component:styleUpdate',
      sel,
    )
    bump()
  }

  return (
    <div className="css-studio-card visual-style-gui">
      <div className="css-studio-card__header">
        <span className="css-studio-card__title">零代码外观微调</span>
        <span className="css-studio-card__sub">与下方 CSS 实时同步</span>
      </div>

      <div className="vsg-grid">
        {/* 1. 内外边距紧凑双列滑块 */}
        <div className="vsg-two-col">
          <div className="vsg-row">
            <div className="vsg-row__head">
              <span>内边距</span>
              <strong>{padVal}px</strong>
            </div>
            <Slider
              min={0}
              max={48}
              step={2}
              value={padVal}
              onChange={(v) => updateStyle({ padding: `${Array.isArray(v) ? v[0] : v}px` })}
            />
          </div>

          <div className="vsg-row">
            <div className="vsg-row__head">
              <span>上下外距</span>
              <strong>{marginY}px</strong>
            </div>
            <Slider
              min={0}
              max={48}
              step={2}
              value={marginY}
              onChange={(v) => {
                const px = `${Array.isArray(v) ? v[0] : v}px`
                updateStyle({ 'margin-top': px, 'margin-bottom': px })
              }}
            />
          </div>
        </div>

        <div className="vsg-row">
          <div className="vsg-row__head">
            <span>圆角弧度 (Radius)</span>
            <div className="vsg-inline-chips">
              <button
                type="button"
                className="vsg-mini-chip"
                onClick={() => updateStyle({ 'border-radius': '0px' })}
              >
                直角
              </button>
              <button
                type="button"
                className="vsg-mini-chip"
                onClick={() => updateStyle({ 'border-radius': '999px' })}
              >
                胶囊
              </button>
              <strong>{radiusVal > 60 ? '胶囊' : `${radiusVal}px`}</strong>
            </div>
          </div>
          <Slider
            min={0}
            max={32}
            step={2}
            value={Math.min(32, radiusVal)}
            onChange={(v) => updateStyle({ 'border-radius': `${Array.isArray(v) ? v[0] : v}px` })}
          />
        </div>

        {/* 2. 背景渐变色板与自定义拾色器 */}
        <div className="vsg-row">
          <div className="vsg-row__head">
            <span>背景材质与渐变</span>
            <label className="vsg-color-picker" title="自定义纯色背景">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => updateStyle({ background: e.target.value })}
              />
              <span>自选色</span>
            </label>
          </div>
          <div className="vsg-swatches">
            {GRADIENT_PRESETS.map((g) => (
              <Tooltip key={g.name} content={g.name} mini>
                <button
                  type="button"
                  aria-label={g.name}
                  className="vsg-swatch-btn"
                  style={{ background: g.value }}
                  onClick={() => updateStyle({ background: g.value })}
                />
              </Tooltip>
            ))}
          </div>
        </div>

        {/* 3. 阴影层级 */}
        <div className="vsg-row">
          <div className="vsg-row__head">
            <span>卡片立体阴影</span>
          </div>
          <div className="vsg-shadow-group">
            {SHADOW_PRESETS.map((sh) => (
              <button
                key={sh.label}
                type="button"
                className={`vsg-shadow-chip${style['box-shadow'] === sh.value ? ' is-active' : ''}`}
                onClick={() => updateStyle({ 'box-shadow': sh.value })}
              >
                {sh.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4. 字体大小、字重、颜色与对齐 */}
        <div className="vsg-row">
          <div className="vsg-row__head">
            <span>文字排版 ({fontSizeVal}px)</span>
            <label className="vsg-color-picker" title="选择文字颜色">
              <input
                type="color"
                value={textColor}
                onChange={(e) => updateStyle({ color: e.target.value })}
              />
              <span>字色</span>
            </label>
          </div>
          <Slider
            min={11}
            max={36}
            step={1}
            value={Math.min(36, Math.max(11, fontSizeVal))}
            onChange={(v) => updateStyle({ 'font-size': `${Array.isArray(v) ? v[0] : v}px` })}
          />
          <div className="vsg-typo-bar">
            <div className="vsg-seg" role="radiogroup" aria-label="文字对齐">
              {(
                [
                  ['left', '居左'],
                  ['center', '居中'],
                  ['right', '居右'],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  className={`vsg-seg__btn${textAlign === val ? ' is-active' : ''}`}
                  onClick={() => updateStyle({ 'text-align': val })}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="vsg-seg" role="radiogroup" aria-label="文字字重">
              {(
                [
                  ['400', '常规'],
                  ['600', '半粗'],
                  ['800', '特粗'],
                ] as const
              ).map(([val, lbl]) => {
                const normW = fontWeight === 'bold' ? '700' : fontWeight
                const active = normW === val || (val === '800' && normW === '700')
                return (
                  <button
                    key={val}
                    type="button"
                    className={`vsg-seg__btn${active ? ' is-active' : ''}`}
                    onClick={() => updateStyle({ 'font-weight': val })}
                  >
                    {lbl}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
