import DataFiller from "@/common/data-filler";
import genData from "./common/gen-data";
import type { CustomData, DataFillerSettings } from "./types";

const regExpSpliterForCustomStr = /[,，\n]+/

declare global {
  interface Window {
    dataFiller: DataFiller
  }
}

window.dataFiller = new DataFiller()

document.addEventListener("mousedown", (event) => {
  if (event.button === 2 && window.dataFiller) {
    window.dataFiller.setClickedElement(event.target as HTMLElement);
  }
});

chrome.runtime.onMessage.addListener((message) => {

  let customDataList: CustomData[] = []
  let isAutoCopy = true

  if (message.localStorage.dataFillerSettings !== undefined) {
    let dataFillerSettings = message.localStorage.dataFillerSettings as DataFillerSettings;
    isAutoCopy = dataFillerSettings.isAutoCopy
    if (Array.isArray(dataFillerSettings.customDataList)) {
      customDataList = dataFillerSettings.customDataList
    } else {
      customDataList = Object.values(dataFillerSettings.customDataList)
    }
  }

  if (message.action === "injectPhoneNumber") {
    console.log(message.localStorage.dataFillerSettings);
    window.dataFiller && window.dataFiller.fillData(genData.getPhoneNum(), isAutoCopy)
    return true
  }
  if (message.action === "injectIdnoMan") {
    window.dataFiller && window.dataFiller.fillData(genData.getIdno('M'), isAutoCopy)
    return true
  }
  if (message.action === "injectIdnoWoman") {
    window.dataFiller && window.dataFiller.fillData(genData.getIdno('F'), isAutoCopy)
    return true
  }
  if (message.action === "injectName") {
    window.dataFiller && window.dataFiller.fillData(genData.getName(), isAutoCopy)
    return true
  }
  if (message.action === "injectCustom1") {
    console.log(customDataList);
    let customData = customDataList.find(i=>i?.id==="injectCustom1")
    if (customData !== undefined) {
      window.dataFiller && window.dataFiller.fillData(genData.getRandomItem(customData.data.split(regExpSpliterForCustomStr)), isAutoCopy)
      return true
    }
  }
  if (message.action === "injectCustom2") {
    let customData = customDataList.find(i=>i?.id==="injectCustom2")
    if (customData !== undefined) {
      window.dataFiller && window.dataFiller.fillData(genData.getRandomItem(customData.data.split(regExpSpliterForCustomStr)), isAutoCopy)
      return true
    }
  }
  if (message.action === "injectCustom3") {
    let customData = customDataList.find(i=>i?.id==="injectCustom3")
    if (customData !== undefined) {
      window.dataFiller && window.dataFiller.fillData(genData.getRandomItem(customData.data.split(regExpSpliterForCustomStr)), isAutoCopy)
      return true
    }
  }
  
  return false
});
  
