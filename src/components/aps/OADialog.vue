<script setup name="OApageHeader">
import { ref, defineModel, defineProps, defineEmits } from 'vue'
let dialogFormVisible = defineModel({
    required: true
})
let props = defineProps({
    title: {
        type: String,
        default: ''
    },
    width: {
        type: Number,
        default: 500
    }

})
const emits = defineEmits(['cancel', 'submit'])
const onCancel = () => {
    dialogFormVisible.value = false
    emits('cancel')
}
const onsubmit = () => {
    emits('submit')
}

</script>
<template>
    <el-dialog v-model="dialogFormVisible" :title="props.title" width="500">
        <slot></slot>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="onCancel">Cancel</el-button>
                <el-button type="primary" @click="onsubmit">
                    Confirm
                </el-button>
            </div>
        </template>
    </el-dialog>
</template>

<style scoped></style>