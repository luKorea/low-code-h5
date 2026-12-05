import type { Category, Editor } from 'grapesjs'

type BlockLike = {
  get: (k: string) => unknown
  set: (k: string, v: unknown) => void
}

type CategoryLike = {
  get: (k: string) => string
  set: (k: string, v: unknown) => void
  destroy?: () => void
  getBlocks?: () => { length: number }
}

const categoryOf = (block: BlockLike) => {
  const cat = block.get('category') as
    | string
    | { id?: string; get?: (k: string) => string }
    | undefined
  return typeof cat === 'string'
    ? cat
    : cat?.id || (typeof cat?.get === 'function' ? cat.get('id') : '')
}

const categoryLabelOf = (block: BlockLike) => {
  const cat = block.get('category') as { get?: (k: string) => string } | undefined
  return typeof cat === 'object'
    ? typeof cat?.get === 'function'
      ? cat.get('label') || cat.get('id')
      : ''
    : ''
}

/**
 * 把 preset 插件吐出来的英文分类（Basic / Extra）统一成中文，
 * 并清掉没有区块的空分类壳。每次 load 都跑一遍，防止插件重复注册。
 */
export function installCategoryNormalization(editor: Editor) {
  const bm = editor.BlockManager

  const normalizeCategories = () => {
    bm.getAll().forEach((block: BlockLike) => {
      const catId = categoryOf(block)
      const catLabel = categoryLabelOf(block)
      if (
        catId === 'Basic' ||
        catId === 'basic' ||
        catLabel === 'Basic' ||
        catLabel === 'basic'
      ) {
        block.set('category', '基础')
      }
    })
    bm.getCategories().each((cat: CategoryLike) => {
      const id = cat.get('id')
      const label = cat.get('label')
      if (id === 'Basic' || id === 'basic' || label === 'Basic') {
        cat.set('label', '基础')
        cat.set('id', '基础')
      }
      if (id === 'Extra' || label === 'Extra') {
        cat.set('label', '其他')
      }
      cat.set('open', true)
    })
    // Drop leftover English Basic category shells
    const doomed: CategoryLike[] = []
    bm.getCategories().each((cat: CategoryLike) => {
      const id = cat.get('id')
      const label = cat.get('label')
      const isBasic = id === 'Basic' || id === 'basic' || label === 'Basic'
      if (!isBasic) return
      const blocks = typeof cat.getBlocks === 'function' ? cat.getBlocks() : null
      if (!blocks || blocks.length === 0) doomed.push(cat)
      else cat.set('label', '基础')
    })
    doomed.forEach((cat) => {
      try {
        bm.getCategories().remove(cat as Category)
      } catch {
        /* 空分类壳可能已被移除 */
      }
    })
    try {
      bm.render()
    } catch {
      /* 渲染失败时下次 load 会再跑一次 */
    }
  }

  normalizeCategories()
  editor.on('load', normalizeCategories)
}
