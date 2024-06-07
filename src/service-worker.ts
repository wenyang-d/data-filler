// background

chrome.contextMenus.create({
    id: "dataFiller",
    title: "Data Filler",
    contexts: ["editable"]
});

chrome.contextMenus.create({
    id: "injectPhoneNumber",
    parentId: "dataFiller",
    title: "inject: phoneNumber",
    contexts: ["editable"]
});

chrome.contextMenus.create({
    id: "injectIdno(Man)",
    parentId: "dataFiller",
    title: "inject: idno(man)",
    contexts: ["editable"]
});
chrome.contextMenus.create({
    id: "injectIdno(Woman)",
    parentId: "dataFiller",
    title: "inject: idno(woman)",
    contexts: ["editable"]
});

chrome.contextMenus.create({
  id: "injectName",
  parentId: "dataFiller",
  title: "inject: name",
  contexts: ["editable"]
});

async function getCurrentTabId() {
  let tab;
	let queryOptions = { active: true, lastFocusedWindow: true };
	// `tab` will either be a `tabs.Tab` instance or `undefined`.
  [tab] = await chrome.tabs.query(queryOptions);
	return tab?.id ?? -1;
}

chrome.contextMenus.onClicked.addListener(async (info) => {
  let curTabId = await getCurrentTabId();
  switch(info.menuItemId) {
    case 'injectPhoneNumber':
      chrome.tabs.sendMessage(curTabId, { action: "injectPhoneNumber"});
      break;
    case 'injectIdno(Man)':
      chrome.tabs.sendMessage(curTabId, { action: "injectIdnoMan"});
      break;
    case 'injectIdno(Woman)':
      chrome.tabs.sendMessage(curTabId, { action: "injectIdnoWoman"});
      break;
    case 'injectName':
      chrome.tabs.sendMessage(curTabId, { action: "injectName"});
      break;
  }

  if (info.menuItemId === "injectPhoneNumber") {
    chrome.tabs.sendMessage(curTabId, { action: "injectPhoneNumber"});
  }
});

