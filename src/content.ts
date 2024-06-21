import DataFiller from "@/common/data-filler";
import genData from "./common/gen-data";
import type { CustomData } from "./types";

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
    if (message.action === "injectPhoneNumber") {
      window.dataFiller && window.dataFiller.fillData(genData.getPhoneNum())
      return true
    }
    if (message.action === "injectIdnoMan") {
      window.dataFiller && window.dataFiller.fillData(genData.getIdno('M'))
      return true
    }
    if (message.action === "injectIdnoWoman") {
      window.dataFiller && window.dataFiller.fillData(genData.getIdno('F'))
      return true
    }
    if (message.action === "injectName") {
      window.dataFiller && window.dataFiller.fillData(genData.getName())
      return true
    }
    if (message.action === "injectCustom1") {
      chrome.storage.local.get('customDataList', (result) => {
        if (result.customDataList) {
          let customDataList: CustomData[] = result.customDataList
          let customData = customDataList.find((item) => {item.id === 'injectCustom1'})
          if (customData && customData.data) {
            window.dataFiller && window.dataFiller.fillData(genData.getRandomItem(customData.data.split(/[,\n]+/)))
          }
        }
      })
      return true
    }
    if (message.action === "injectCustom2") {
      chrome.storage.local.get('customDataList', (result) => {
        if (result.customDataList) {
          let customDataList: CustomData[] = result.customDataList
          let customData = customDataList.find((item) => {item.id === 'injectCustom2'})
          if (customData && customData.data) {
            window.dataFiller && window.dataFiller.fillData(genData.getRandomItem(customData.data.split(/[,\n]+/)))
          }
        }
      })
      return true
    }
    if (message.action === "injectCustom3") {
      chrome.storage.local.get('customDataList', (result) => {
        if (result.customDataList) {
          let customDataList: CustomData[] = result.customDataList
          let customData = customDataList.find((item) => {item.id === 'injectCustom3'})
          if (customData && customData.data) {
            window.dataFiller && window.dataFiller.fillData(genData.getRandomItem(customData.data.split(/[,\n]+/)))
          }
        }
      })
      return true
    }
    return false
});
  
