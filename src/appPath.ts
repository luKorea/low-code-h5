/** 开发时为空，生产构建为 `/lowcode`。路由和手写跳转都走这里。 */
export function appBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, '')
}

export function appPath(path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${appBase()}${suffix}`
}
