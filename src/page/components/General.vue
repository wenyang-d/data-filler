<script setup lang="ts">
import { ref } from 'vue'
import type { CustomData, DataFillerSettings } from '@/types';

const isAutoCopy = ref(true)
const dataList = ref<CustomData[]>([
  { name: '', data: ''}, { name: '', data: ''}, { name: '', data: ''}
])

chrome.storage.local.get(['dataFillerSettings'], (result) => {
  if (result.dataFillerSettings) {
    const dataFillerSettings = result.dataFillerSettings as DataFillerSettings
    if (Array.isArray(dataFillerSettings.customDataList)) {
      dataList.value = result.customDataList
    } else {
      dataList.value = Object.values(dataFillerSettings.customDataList)
    }
    if (dataFillerSettings.isAutoCopy !== undefined) {
      isAutoCopy.value = dataFillerSettings.isAutoCopy
    }
  }
})

function reset() {
  console.log(isAutoCopy.value);
  console.log(dataList.value);
  console.log(Array.isArray(dataList.value));
  console.log(typeof dataList.value);
  let tt = dataList.value as CustomData[]
  console.log(tt);
  
  tt.forEach((data) => {
    if (data.id) {
      chrome.contextMenus.remove(data.id)
    }
  })
  isAutoCopy.value = true
  dataList.value = [
    { name: '', data: ''}, { name: '', data: ''}, { name: '', data: ''}
  ]
  chrome.storage.local.remove(['dataFillerSettings'])
}

function save() {
  for (const [index, data] of Array.from(dataList.value).entries()) {
    if (data.name && data.data) {
      data.id = chrome.contextMenus.create({
        id: `injectCustom${index+1}`,
        parentId: "dataFiller",
        title: `${index+1}:${data.name}`,
        contexts: ["all"]
      }).toString()
    }
  }
  chrome.storage.local.set({
    'dataFillerSettings': {
      'customDataList': dataList.value,
      'isAutoCopy': isAutoCopy.value
    }
  })
}

// chrome.contextMenus.create({
  //   id: "injectCustom1",
  //   parentId: "dataFiller",
  //   title: "1:custom",
  //   contexts: ["all"]
  // })
  // chrome.storage.local.set({
  //   'custom1DataList': ['随机串1', '随机串2', '随机串12783sc']
  // }, function() {
  //   if(kaifaz.value) { kaifaz.value.innerText = '保存成功！' }
  // })

</script>

<template>
<div flex flex-col>
  <el-row mt20px justify="space-between">
    <el-text>获取数据时是否自动复制到粘贴板</el-text>
    <el-switch 
      inline-prompt
      active-text="是"
      inactive-text="否"
      v-model="isAutoCopy" 
    />
  </el-row>

  <el-row mt20px mb20px>
    <el-divider content-position="left">自定义数据集设置</el-divider>
  </el-row>

  <div flex flex-col v-for="(custdata, index) in dataList">
    <div flex flex-justify-between items-center mb15px>
      <span><el-text>字段名</el-text></span>
      <el-input
        style="width: 220px; display: inline; margin-right: 5px;"
        v-model="custdata.name"
        maxlength="20"
        placeholder="添加到右键菜单的名字"
        show-word-limit
        type="text"
      />
    </div>
  
    <div flex flex-justify-between items-start mb15px>
      <el-text style="margin-top: 5px; align-self: self-start">数据列表</el-text>
      <el-input 
        v-model="custdata.data"
        maxlength="200"
        style="width: 220px; display: inline; margin-right: 5px;"
        :autosize="{ minRows: 2, maxRows: 10 }"
        placeholder='输入以","或换行分隔的数据列表'
        show-word-limit
        type="textarea"
      />
    </div>
    <el-divider v-if="index !== dataList.length-1" />
  </div>

  <div mt20px flex justify-end>
    <el-button self-end type="danger" size="default" @click="reset">重置</el-button>
    <el-button type="success" size="default" @click="save">保存</el-button>
  </div>

</div>
</template>

<style scoped>

</style>
