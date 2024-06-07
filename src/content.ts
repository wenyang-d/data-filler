import DataFiller from "@/common/data-filler";
import genData from "./common/gen-data";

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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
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
    return false
});
  
