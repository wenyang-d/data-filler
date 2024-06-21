<script setup lang="ts">
import General from './components/General.vue';
import { ref } from 'vue';
import type { TabsPaneContext } from 'element-plus'

const activeName = ref('first')

const handleClick = (tab: TabsPaneContext, event: Event) => {
  console.log(tab, event)
}

</script>

<template>
<div h-full flex-col-center>
  <el-header flex-shrink-1 h50px>
    <div text-emerald text-20px font-500 text-center>Data Filler Setting</div>
  </el-header>
  <el-main mt-a mb-a>
    <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
      <el-tab-pane label="General" name="first"><General /></el-tab-pane>
      <el-tab-pane label="Other" name="second">开发中...</el-tab-pane>
    </el-tabs>
  </el-main>

  <el-footer flex-shrink-1 p10px>
    <p text-center>Power by DengWenYang</p>
  </el-footer>
</div>
</template>

<style scoped lang="less">

.demo-tabs > .el-tabs__content {
  padding: 32px;
  color: #ffffff;
  font-size: 32px;
  font-weight: 600;
}
</style>