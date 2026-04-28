import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

type NavbarConfigFile = {
  strategy?: 'append' | 'replace'
  items?: unknown[]
}

type SidebarConfigFile = {
  strategy?: 'merge' | 'replace'
  routes?: Record<string, unknown>
}

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(currentDir, '../../..')
const managedConfigDir = path.join(projectRoot, 'docs/.cms/config')

function readJsonFile<T>(fileName: string, fallback: T): T {
  const filePath = path.join(managedConfigDir, fileName)

  if (!fs.existsSync(filePath)) {
    return fallback
  }

  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T
  } catch (error) {
    console.warn(`[plume-cms] Failed to parse ${fileName}:`, error)
    return fallback
  }
}

export function resolveCmsNavbar<T>(existing: T[]): T[] {
  const cmsNavbar = readJsonFile<NavbarConfigFile>('navbar.json', { strategy: 'append', items: [] })

  if (!Array.isArray(cmsNavbar.items) || cmsNavbar.items.length === 0) {
    return existing
  }

  return cmsNavbar.strategy === 'replace'
    ? cmsNavbar.items as T[]
    : [...existing, ...cmsNavbar.items as T[]]
}

export function resolveCmsSidebar<T extends Record<string, unknown>>(existing: T): T {
  const cmsSidebar = readJsonFile<SidebarConfigFile>('sidebar.json', { strategy: 'merge', routes: {} })

  if (!cmsSidebar.routes || typeof cmsSidebar.routes !== 'object') {
    return existing
  }

  return cmsSidebar.strategy === 'replace'
    ? cmsSidebar.routes as T
    : { ...existing, ...cmsSidebar.routes as T }
}
