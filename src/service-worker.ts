// background
import { CustomData, DataFillerSettings } from "./types";

chrome.contextMenus.create({
    id: "dataFiller",
    title: "Data Filler",
    contexts: ["all"]
});

chrome.contextMenus.create({
    id: "injectPhoneNumber",
    parentId: "dataFiller",
    title: "q:phoneNumber",
    contexts: ["all"]
});

chrome.contextMenus.create({
    id: "injectIdnoMan",
    parentId: "dataFiller",
    title: "w:idno(man)",
    contexts: ["all"]
});
chrome.contextMenus.create({
    id: "injectIdnoWoman",
    parentId: "dataFiller",
    title: "e:idno(woman)",
    contexts: ["all"]
});

chrome.contextMenus.create({
  id: "injectName",
  parentId: "dataFiller",
  title: "r:name",
  contexts: ["all"]
});

export async function getCurrentTabId() {
  let tab;
	let queryOptions = { active: true, lastFocusedWindow: true };
	// `tab` will either be a `tabs.Tab` instance or `undefined`.
  [tab] = await chrome.tabs.query(queryOptions);
	return tab?.id ?? -1;
};

// Allows users to open the side panel by clicking on the action toolbar icon
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));


chrome.contextMenus.onClicked.addListener(async (info) => {
  let curTabId = await getCurrentTabId();
  let storage = await chrome.storage.local.get('dataFillerSettings');
  
  switch(info.menuItemId) {
    case 'injectPhoneNumber':
      console.log(storage.dataFillerSettings);
      chrome.tabs.sendMessage(curTabId, { action: "injectPhoneNumber", localStorage: storage });
      break;
    case 'injectIdnoMan':
      chrome.tabs.sendMessage(curTabId, { action: "injectIdnoMan", localStorage: storage });
      break;
    case 'injectIdnoWoman':
      chrome.tabs.sendMessage(curTabId, { action: "injectIdnoWoman", localStorage: storage });
      break;
    case 'injectName':
      chrome.tabs.sendMessage(curTabId, { action: "injectName", localStorage: storage });
      break;
    case 'injectCustom1':
      chrome.tabs.sendMessage(curTabId, { action: "injectCustom1", localStorage: storage });
      break;
    case 'injectCustom2':
      chrome.tabs.sendMessage(curTabId, { action: "injectCustom2", localStorage: storage });
      break;
    case 'injectCustom3':
      chrome.tabs.sendMessage(curTabId, { action: "injectCustom3", localStorage: storage });
      break;
  }

});

