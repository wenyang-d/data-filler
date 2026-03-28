import genData from './common/gen-data'
import type { CustomData, DataFillerSettings } from './types'

const ROOT_MENU_ID = 'dataFiller'
const BASE_MENU_ITEMS = [
  { id: 'injectPhoneNumber', title: 'q:phoneNumber' },
  { id: 'injectIdnoMan', title: 'w:idno(man)' },
  { id: 'injectIdnoWoman', title: 'e:idno(woman)' },
  { id: 'injectName', title: 'r:name' }
] as const
const CUSTOM_DATA_SPLITTER = /[,，\n]+/
const ALLOWED_PROTOCOLS = ['http:', 'https:', 'file:']

interface StoredCustomData {
  id?: string
  name: string
  data: string
}

type FillAction =
  | 'injectPhoneNumber'
  | 'injectIdnoMan'
  | 'injectIdnoWoman'
  | 'injectName'
  | 'injectCustom1'
  | 'injectCustom2'
  | 'injectCustom3'

type BridgeWindow = Window & {
  __dataFillerClickedElement?: HTMLElement
  __dataFillerBridgeInstalled?: boolean
}

function canInjectToUrl(url?: string): boolean {
  if (!url) {
    return false
  }

  try {
    const parsed = new URL(url)
    return ALLOWED_PROTOCOLS.includes(parsed.protocol)
  } catch {
    return false
  }
}

function installPageBridge(): void {
  const bridgeWindow = window as BridgeWindow
  if (bridgeWindow.__dataFillerBridgeInstalled) {
    return
  }

  // 右键菜单点击发生在扩展进程，拿不到页面中的 DOM 引用。
  // 这里把“最近一次右键点中的元素”先存在页面里，后续任何一次 executeScript 都能继续沿用它。
  document.addEventListener('mousedown', (event) => {
    if (event.button === 2) {
      bridgeWindow.__dataFillerClickedElement = event.target as HTMLElement
    }
  })

  bridgeWindow.__dataFillerBridgeInstalled = true
}

function fillDataOnPage(data: string, isAutoCopy: boolean): void {
  type FillableElement = HTMLInputElement | HTMLTextAreaElement

  const bridgeWindow = window as BridgeWindow
  const clickedElement = bridgeWindow.__dataFillerClickedElement
  const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
  const targetElement = clickedElement ?? activeElement

  const fireEvents = (element: FillableElement) => {
    ['input', 'click', 'change', 'blur'].forEach((eventName) => {
      const event = new Event(eventName, { bubbles: true, cancelable: true })
      element.dispatchEvent(event)
    })
  }

  const fallbackCopy = () => {
    const textarea = document.createElement('textarea')
    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : undefined
    textarea.value = data
    textarea.setAttribute('readonly', 'true')
    textarea.style.position = 'fixed'
    textarea.style.top = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)

    try {
      textarea.focus()
      textarea.select()
      document.execCommand('copy')
    } finally {
      textarea.remove()
      previousActiveElement?.focus()
    }
  }

  const copyPromise = isAutoCopy
    ? navigator.clipboard.writeText(data).catch(() => fallbackCopy())
    : Promise.resolve()

  void copyPromise.finally(() => {
    if (!targetElement) {
      bridgeWindow.__dataFillerClickedElement = undefined
      return
    }

    const tagName = targetElement.tagName.toLowerCase()
    if (!['input', 'textarea'].includes(tagName)) {
      bridgeWindow.__dataFillerClickedElement = undefined
      return
    }

    const inputElement = targetElement as FillableElement
    inputElement.value = data
    bridgeWindow.__dataFillerClickedElement = undefined
    fireEvents(inputElement)
  })
}

async function ensurePageBridge(tabId: number, frameId?: number): Promise<void> {
  try {
    await chrome.scripting.executeScript({
      target: frameId !== undefined ? { tabId, frameIds: [frameId] } : { tabId },
      world: 'MAIN',
      func: installPageBridge
    })
  } catch (error) {
    console.error('[data-filler][sw] failed to install page bridge', error)
  }
}

function readCustomDataList(settings?: DataFillerSettings): CustomData[] {
  if (!settings) {
    return []
  }

  return Array.isArray(settings.customDataList)
    ? settings.customDataList
    : Object.values(settings.customDataList)
}

function resolveDataForAction(action: FillAction, settings?: DataFillerSettings): string | undefined {
  switch (action) {
    case 'injectPhoneNumber':
      return genData.getPhoneNum()
    case 'injectIdnoMan':
      return genData.getIdno('M')
    case 'injectIdnoWoman':
      return genData.getIdno('F')
    case 'injectName':
      return genData.getName()
    case 'injectCustom1':
    case 'injectCustom2':
    case 'injectCustom3': {
      const customData = readCustomDataList(settings).find((item) => item?.id === action)
      return customData
        ? genData.getRandomItem(customData.data.split(CUSTOM_DATA_SPLITTER))
        : undefined
    }
  }
}

async function createContextMenus(): Promise<void> {
  // 右键菜单是“全局注册”的：service worker 重启后，旧菜单不会自动消失。
  // 这里先 removeAll 再重建，目的是让初始化具备幂等性，避免 duplicate id。
  await chrome.contextMenus.removeAll()

  chrome.contextMenus.create({
    id: ROOT_MENU_ID,
    title: 'Data Filler',
    contexts: ['all']
  })

  BASE_MENU_ITEMS.forEach((item) => {
    chrome.contextMenus.create({
      id: item.id,
      parentId: ROOT_MENU_ID,
      title: item.title,
      contexts: ['all']
    })
  })

  const { dataFillerSettings } = await chrome.storage.local.get('dataFillerSettings')
  const customDataList = readCustomDataList(dataFillerSettings)

  customDataList.forEach((item: StoredCustomData, index: number) => {
    if (!item.name || !item.data) {
      return
    }

    chrome.contextMenus.create({
      id: `injectCustom${index + 1}`,
      parentId: ROOT_MENU_ID,
      title: `${index + 1}:${item.name}`,
      contexts: ['all']
    })
  })

  console.info('[data-filler][sw] context menus are ready')
}

async function injectBridgeIntoExistingTabs(): Promise<void> {
  const tabs = await chrome.tabs.query({})
  await Promise.allSettled(
    tabs
      .filter((tab) => tab.id !== undefined && canInjectToUrl(tab.url))
      .map((tab) => ensurePageBridge(tab.id as number))
  )
  console.info('[data-filler][sw] attempted bridge injection for existing tabs')
}

async function getCurrentTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true })
  return tab
}

async function sendActionToCurrentTab(action: FillAction, frameId?: number): Promise<void> {
  const currentTab = await getCurrentTab()
  if (!currentTab?.id) {
    console.warn('[data-filler][sw] no active tab found for action:', action)
    return
  }

  if (!canInjectToUrl(currentTab.url)) {
    console.warn('[data-filler][sw] current page does not allow script execution:', currentTab.url)
    return
  }

  const { dataFillerSettings } = await chrome.storage.local.get('dataFillerSettings')
  const data = resolveDataForAction(action, dataFillerSettings)
  if (!data) {
    console.warn('[data-filler][sw] no data resolved for action:', action)
    return
  }

  await ensurePageBridge(currentTab.id, frameId)

  try {
    // 这里改成 service worker 直接把填充逻辑执行到页面里。
    // 原因是 executeScript 能稳定运行，但它注入的脚本并不适合再走 runtime 消息接收端；
    // 直接携带最终数据下发，能避开“Receiving end does not exist”这一整类脆弱链路。
    await chrome.scripting.executeScript({
      target: frameId !== undefined ? { tabId: currentTab.id, frameIds: [frameId] } : { tabId: currentTab.id },
      world: 'MAIN',
      func: fillDataOnPage as unknown as () => void,
      args: [data, dataFillerSettings?.isAutoCopy ?? true]
    })
    console.info('[data-filler][sw] action executed on page:', action)
  } catch (error) {
    console.error('[data-filler][sw] failed to execute action on page:', action, error)
  }
}

async function bootstrapExtension(): Promise<void> {
  await createContextMenus()
  await injectBridgeIntoExistingTabs()
}

chrome.runtime.onInstalled.addListener(() => {
  void bootstrapExtension()
})

chrome.runtime.onStartup.addListener(() => {
  void bootstrapExtension()
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && canInjectToUrl(tab.url)) {
    void ensurePageBridge(tabId)
  }
})

void bootstrapExtension()

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error('[data-filler][sw] failed to configure side panel', error))

chrome.commands.onCommand.addListener((command) => {
  if (command === 'injectPhoneNumber') {
    void sendActionToCurrentTab('injectPhoneNumber')
  }
})

chrome.contextMenus.onClicked.addListener((info) => {
  switch (info.menuItemId) {
    case 'injectPhoneNumber':
    case 'injectIdnoMan':
    case 'injectIdnoWoman':
    case 'injectName':
    case 'injectCustom1':
    case 'injectCustom2':
    case 'injectCustom3':
      void sendActionToCurrentTab(info.menuItemId, info.frameId)
      break
    default:
      console.warn('[data-filler][sw] unknown menu item clicked:', info.menuItemId)
  }
})
