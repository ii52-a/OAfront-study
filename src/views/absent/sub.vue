<script setup name="subabsent">
// import OAPageHeader from '@/components/aps/OAPageHeader.vue';
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, emitChangeFn } from 'element-plus'
import absentHttp from '@/api/absent'
import formatISODateTime from '@/utils/datetimeFormatter'
import OAMain from '@/components/OAMain.vue';
import OApagination from '@/components/aps/OApagination.vue';
import OADialog from '@/components/aps/OADialog.vue';
// import absent from '@/api/absent';
let absents = ref([])
let pagination = reactive({
    total: 0,
    page: 1
})
let dialogFormVisible = ref(false)
let handleIndex = null
let onShowDialog = (index) => {
    absentForm.status = 2
    absentForm.response_content = ""
    dialogFormVisible.value = true
    handleIndex = index
}
let absentForm = reactive({
    status: 2,
    response_content: ""
})
let fs = (a) => {
    if (a === 2) return false
    else return true
}
let rules = reactive({
    status: [{ required: true, message: '请选择审批结果', trigger: 'change' }],
    response_content: [{ required: true, message: "请输入理由", trigger: 'blur' }]
})
let absentFormRef = ref()
onMounted(async () => {
    try {
        let data = await absentHttp.getSubAbsents()
        pagination.total = data.count;
        absents.value = data.results
    } catch (detail) {
        ElMessage.error(detail)
    }
})
const onSubmitAbsent = () => {
    absentFormRef.value.validate(async (vaild, fields) => {
        if (vaild) {
            try {
                dialogFormVisible.value = false
                const absent = absents.value[handleIndex]
                const data = await absentHttp.handleSubmitAbsent(absent.id, absentForm.status, absentForm.response_content)
                console.log(data);

                absents.value.splice(handleIndex, 1, data)
                ElMessage.success('下属考勤处理成功')

            } catch (detail) {
                ElMessage.error(detail)
            }
        }
    })
}
</script>
<template>
    <OADialog title="处理考勤" v-model="dialogFormVisible" @submit="onSubmitAbsent">
        <el-form :model="absentForm" :rules="rules" ref="absentFormRef" label-width="100px">
            <el-form-item label-width="100px" label="当前状态">
                <el-tag type="warning">审核中</el-tag>
            </el-form-item>
            <el-form-item label="结果" prop="status">
                <el-radio-group v-model="absentForm.status">
                    <el-radio :value="2">批准请假</el-radio>
                    <el-radio :value="3">拒绝请假</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item label="理由/祝愿" prop="response_content">
                <el-input type="textarea" row="5" v-model="absentForm.response_content" autocomplete="off" />
            </el-form-item>
        </el-form>
    </OADialog>
    <OAMain title="下属考勤"><el-card>
            <el-table :data="absents" style="width: 100%">
                <el-table-column prop="title" label="标题" />
                <el-table-column prop="absent_type.name" label="类型" />
                <el-table-column label="发起时间">
                    <template #default="scope">
                        {{ formatISODateTime.formatISOToFullDateTime(scope.row.create_time) }}
                    </template>
                </el-table-column>
                <el-table-column prop="start_date" label="开始日期" />
                <el-table-column prop="end_date" label="结束日期" />
                <el-table-column prop="responder.realname" label="审核领导" />
                <el-table-column prop="request_content" label="原因" />
                <el-table-column prop="response_content" label="反馈意见" />
                <el-table-column label="审核状态">
                    <template #default="scope">
                        <el-tag type="warning" v-if="scope.row.status === 1">审核中</el-tag>
                        <el-tag type="success" v-else-if="scope.row.status === 2">已通过</el-tag>
                        <el-tag type="danger" v-else>已拒绝</el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="状态">
                    <template #default="scope">
                        <el-button v-if="scope.row.status === 1" @click="onShowDialog(scope.$index)" type="primary"
                            icon="EditPen" />
                        <el-tag type="success" v-else>已处理</el-tag>
                    </template>
                </el-table-column>
            </el-table>
            <template #footer>
                <OApagination v-model="pagination" :total="pagination.total"></OApagination>
            </template>
        </el-card></OAMain>


</template>

<style scoped>
.el-pagination {
    justify-content: center;
}

.el-space:deep(.el-space__item) {
    width: 100%;
}
</style>