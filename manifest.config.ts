import { defineManifest } from '@crxjs/vite-plugin'
import packageJson from './package.json'

const { version } = packageJson

// Convert from Semver (example: 0.1.0-beta6)
const [major, minor, patch, label = '0'] = version
  // can only contain digits, dots, or dash
  .replace(/[^\d.-]+/g, '')
  // split into version parts
  .split(/[.-]/)


export default defineManifest(async (env) => ({
  manifest_version: 3,
  name:
    env.mode === 'staging'
      ? '[INTERNAL] Data Filler'
      : 'Data Filler',
  // up to four numbers separated by dots
  version: `${major}.${minor}.${patch}.${label}`,
  // semver is OK in "version_name"
  version_name: version,
  icons: {
    "16": "public/images/icon-16.png",
    "32": "public/images/icon-32.png",
    "48": "public/images/icon-48.png",
    "64": "public/images/icon-64.png",
    "96": "public/images/icon-96.png",
    "128": "public/images/icon-128.png"
  },
  action: { "default_title": "Click to open panel" },
  permissions: ["storage", "contextMenus", "clipboardWrite", "activeTab", "scripting", "sidePanel"],
  side_panel: {
    default_path: 'index.html'
  },
  background: {
    "service_worker": "src/service-worker.ts",
    "type": "module"
  },
  content_scripts: [
    {
      "matches": ["<all_urls>"],
      "js": ["src/content.ts"]
    }
  ]

}))