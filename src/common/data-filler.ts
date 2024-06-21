type FillableElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

class DataFiller {
    public clickedElement: HTMLElement | undefined;

    private fireEvents(element: FillableElement): void {
    // 依次在element上触发事件：输入、点击、更改和失去焦点
    // 解决某些输入框设置value后，失焦后value自动消失的问题（可能是原本页面的js行为）
        ["input", "click", "change", "blur"].forEach((event) => {
          const changeEvent = new Event(event, { bubbles: true, cancelable: true });
          element.dispatchEvent(changeEvent);
        });
      }

    public setClickedElement(element: HTMLElement | undefined): void {
        this.clickedElement = element;
    }

    public fillData(data: string): void {
        let isAutoCopy = true
        chrome.storage.local.get('isAutoCopy', (result) => {
            if (result.isAutoCopy) {
                isAutoCopy = result.isAutoCopy
                console.log(`result.isAutoCopy: ${result.isAutoCopy}`);
            }
        })
        console.log(`isAutoCopy: ${isAutoCopy}`);
        
        if (isAutoCopy) { navigator.clipboard.writeText(data) }
        const element = this.clickedElement || document.activeElement
        if (!element) {
            this.setClickedElement(undefined)
            return
        }
        const tagName = element.tagName.toLowerCase()
        if (["input", "textarea"].includes(tagName)) {
            const inputElement = element as HTMLInputElement | HTMLTextAreaElement
            inputElement.value = data
            this.setClickedElement(undefined);
            // 非常重要的一步，模拟元素交互操作（输入、点击、更改和失去焦点）
            this.fireEvents(inputElement); 
        }
    }
}

export default DataFiller;