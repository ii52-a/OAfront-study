<script setup name="OApageHeader">
import OAPageHeader from './aps/OAPageHeader.vue';
import { defineProps } from 'vue';
let props = defineProps({
    title: String
})
</script>
<template>
    <el-space direction="vertical" fill style="width: 100%;" :size="20">
        <OAPageHeader :content="props.title"></OAPageHeader>
        <slot></slot>
    </el-space>

</template>

<style scoped>
.el-space:deep(.el-space__item) {
    width: 100%;
}
</style>