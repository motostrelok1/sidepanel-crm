import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  webExt: {
    binaries: {
      chrome: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    },
  },
  manifest: {
    name: 'Sidepanel CRM',
    description: 'CRM в боковой панели браузера: канбан, список, таблица, гант, календарь',
    permissions: ['sidePanel', 'storage', 'unlimitedStorage'],
  },
});
