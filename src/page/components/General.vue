<script setup lang="ts">
import { ref } from 'vue'
import type { CustomData, DataFillerSettings } from '@/types'

const isAutoCopy = ref(true)
const dataList = ref<CustomData[]>([
  { name: '', data: '' },
  { name: '', data: '' },
  { name: '', data: '' }
])

chrome.storage.local.get(['dataFillerSettings'], (result) => {
  if (result.dataFillerSettings) {
    const dataFillerSettings = result.dataFillerSettings as DataFillerSettings
    if (Array.isArray(dataFillerSettings.customDataList)) {
      // 这里必须从 dataFillerSettings 读取，而不是 result 顶层。
      // 否则存储明明成功了，但面板重新打开后会像是"没保存"，排查时很容易误以为是 storage 或菜单逻辑有问题。
      dataList.value = dataFillerSettings.customDataList
    } else {
      dataList.value = Object.values(dataFillerSettings.customDataList)
    }
    if (dataFillerSettings.isAutoCopy !== undefined) {
      isAutoCopy.value = dataFillerSettings.isAutoCopy
    }
  }
})

function reset() {
  for (const data of dataList.value) {
    if (data.id) {
      chrome.contextMenus.remove(data.id)
    }
  }

  isAutoCopy.value = true
  dataList.value = [
    { name: '', data: '' },
    { name: '', data: '' },
    { name: '', data: '' }
  ]
  chrome.storage.local.remove(['dataFillerSettings'])
}

function save() {
  // 自定义菜单的 id 是固定的 injectCustom1/2/3。
  // 保存前先删除同 id 菜单，目的是让"重复保存"也保持幂等，避免再次遇到 duplicate id。
  ['injectCustom1', 'injectCustom2', 'injectCustom3'].forEach((id) => chrome.contextMenus.remove(id))

  for (const [index, data] of Array.from(dataList.value).entries()) {
    if (data.name && data.data) {
      data.id = chrome.contextMenus.create({
        id: `injectCustom${index + 1}`,
        parentId: 'dataFiller',
        title: `${index + 1}:${data.name}`,
        contexts: ['all']
      }).toString()
    }
  }

  chrome.storage.local.set({
    dataFillerSettings: {
      customDataList: dataList.value,
      isAutoCopy: isAutoCopy.value
    }
  })
}
</script>

<template>
<div flex flex-col>
  <el-row mt20px justify="space-between">
    <el-text>获取数据时是否自动复制到粘贴板</el-text>
    <el-switch
      v-model="isAutoCopy"
      inline-prompt
      active-text="是"
      inactive-text="否"
    />
  </el-row>

  <el-row mt20px mb20px>
    <el-divider content-position="left">自定义数据集设置</el-divider>
  </el-row>

  <div v-for="(custdata, index) in dataList" flex flex-col>
    <div flex flex-justify-between items-center mb15px>
      <span><el-text>字段名</el-text></span>
      <el-input
        v-model="custdata.name"
        style="width: 220px; display: inline; margin-right: 5px;"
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
        :autosize="{ minRows: 2, maxRows: 2 }"
        placeholder='输入以","或换行分隔的数据列表'
        show-word-limit
        type="textarea"
      />
    </div>
    <el-divider v-if="index !== dataList.length - 1" />
  </div>

  <div mt20px flex justify-end>
    <el-button self-end type="danger" size="default" @click="reset">重置</el-button>
    <el-button type="success" size="default" @click="save">保存</el-button>
  </div>
</div>
</template>
