<script setup lang="ts">
import General from './components/General.vue'
import { ref } from 'vue'

const activeName = ref('general')
</script>

<template>
<div h-full flex-col-center>
  <el-header flex-shrink-1 h50px>
    <div text-emerald text-20px font-500 text-center>Data Filler Setting</div>
  </el-header>
  <el-main mt-a mb-a>
    <el-tabs v-model="activeName">
      <el-tab-pane label="General" name="general"><General /></el-tab-pane>
    </el-tabs>
  </el-main>
</div>
</template>
