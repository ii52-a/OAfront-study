<script setup name="OApageHeader">
import { defineProps, defineModel } from 'vue';
const props = defineProps({
    total: {
        type: Number,
        default: 0
    },
    pageSize: {
        type: Number,
        default: 5
    }

})
let page = defineModel({
    required: true
})
// console.log(page);

</script>
<template>
    <el-pagination layout="prev, pager, next" :total="props.total" v-model:current-page="page.page"
        :page-size="props.pageSize" />
</template>

<style scoped>
.el-space:deep(.el-space__item) {
    width: 100%;
}

.el-pagination {
    justify-content: center;
}
</style>