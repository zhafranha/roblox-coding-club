export function repositoryBase(value = process.env.PORTAL_BASE ?? '/roblox-coding-club/') {
  if (value !== '/' && !/^\/[a-zA-Z0-9_-][a-zA-Z0-9._-]*\/$/.test(value)) {
    throw new Error('PORTAL_BASE must be / or /repository-name/')
  }
  return value
}
