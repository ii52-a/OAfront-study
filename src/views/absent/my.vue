<script setup>
import OAPageHeader from '@/components/aps/OAPageHeader.vue';
import { reactive, ref, onMounted, computed, watch } from 'vue'
import { ElMessage, emitChangeFn } from 'element-plus'
import absentHttp from '@/api/absent'
import formatISODateTime from '@/utils/datetimeFormatter'
import OAMain from '@/components/OAMain.vue';
import OApagination from '@/components/aps/OApagination.vue';
import OADialog from '@/components/aps/OADialog.vue';
const dialogFormVisible = ref(false)
const formLabelWidth = '100px'
const absentForm = reactive({
    title: '',
    absent_type_id: null,
    date_range: [],
    request_content: ''
})
const absents = ref([])
let responder = reactive({
    email: '',
    realname: ''
})
const onShowDialog = () => {
    absentForm.title = absentForm.request_content = '';
    absentForm.absent_type_id = null;
    absentForm.date_range = [];
    dialogFormVisible.value = true

}
let rules = reactive({
    title: [
        { required: true, message: "请输入标题", trigger: 'blur' },
    ],
    absent_type_id: [
        { required: true, message: "请选择请假类型", trigger: 'change' },
    ],
    date_range: [
        { required: true, message: "请选择日期", trigger: 'blur' }
    ],
    request_content: [
        { required: true, message: "请输入请假理由", trigger: 'blur' },
    ]
})
const absent_types = ref([])
const absentFormRef = ref()
const pagination = reactive({
    total: 0,
    page: 1,
})
const onsubmit = () => {
    absentFormRef.value.validate(async (valid, fields) => {
        if (valid) {
            let data = {
                title: absentForm.title,
                absent_type_id: absentForm.absent_type_id,
                start_date: absentForm.date_range[0],
                end_date: absentForm.date_range[1],
                request_content: absentForm.request_content
            }
            try {
                let absent = await absentHttp.applyAbsent(data)
                ElMessage.success("成功递交申请")
                absents.value.unshift(absent)
                dialogFormVisible.value = false
            } catch (detail) {
                ElMessage.error(detail)
            }
        }
    })
}
watch(() => pagination.page, async (newvalue) => {
    try {
        let absents_data = await absentHttp.getMyAbsents(newvalue)
        absents.value = absents_data.results
        pagination.total = absents_data.count
    } catch (err) {
        ElMessage.error(err || "响应错误")
    }

})
const responderStr = computed(() => {
    if (responder.email) {
        return `${responder.realname}(${responder.email})`
    }
    return '无'
})



onMounted(async () => {
    try {
        let datas = await
            absentHttp.getAbsentTypes()
        absent_types.value = datas

        const responder_data = await absentHttp.getResponder()
        Object.assign(responder, responder_data)

        let absents_data = await absentHttp.getMyAbsents(1)
        absents.value = absents_data.results
        pagination.total = absents_data.count
        // console.log(absents.value)
    } catch (detail) {
        ElMessage.error(detail)
    }
}
)
</script>
<template>
    <OAMain title="个人考勤"> <el-card style="text-align: right;max-width: 100%">

            <div class="button_class">
                <el-button type="primary" @click="onShowDialog"><el-icon>
                        <Plus />
                    </el-icon>发起考勤</el-button>
            </div>

        </el-card>
        <el-card>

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
                <el-table-column label="审核领导">
                    {{ responderStr }}
                </el-table-column>
                <el-table-column prop="request_content" label="原因" />
                <el-table-column prop="response_content" label="反馈意见" />
                <el-table-column label="审核状态">
                    <template #default="scope">
                        <el-tag type="warning" v-if="scope.row.status === 1">审核中</el-tag>
                        <el-tag type="success" v-else-if="scope.row.status === 2">已通过</el-tag>
                        <el-tag type="danger" v-else>已拒绝</el-tag>
                    </template>
                </el-table-column>
            </el-table>
            <template #footer>
                <!-- <el-pagination layout="prev, pager, next" :total="pagination.total"
                    v-model:current-page="pagination.page" :page-size="5" /> -->
                <OApagination v-model="pagination" :total="pagination.total"></OApagination>
            </template>
        </el-card>

    </OAMain>
    <OADialog title="发起请假" v-model="dialogFormVisible" @submit="onsubmit"><el-form :model="absentForm" :rules="rules"
            ref="absentFormRef">
            <el-form-item label="标题" :label-width="formLabelWidth" prop="title">
                <el-input v-model="absentForm.title" autocomplete="off" />
            </el-form-item>
            <el-form-item label="请假类型" :label-width="formLabelWidth" prop="absent_type_id">
                <el-select v-model="absentForm.absent_type_id" placeholder="请选择请假类型">
                    <el-option v-for="item in absent_types" :label="item.name" :value="item.id" />

                </el-select>
            </el-form-item>
            <el-form-item label="请假时间" :label-width="formLabelWidth" prop="date_range">
                <div class="demo-date-picker">
                    <div class="block">
                        <el-date-picker v-model="absentForm.date_range" type="daterange" range-separator="到"
                            start-placeholder="起始日期" end-placeholder="结束日期" size="default" format="YYYY-MM-DD"
                            value-format="YYYY-MM-DD" />
                    </div>
                </div>
            </el-form-item>
            <el-form-item label="审批领导" :label-width="formLabelWidth">
                <el-input :value="responderStr" readonly disabled autocomplete="off" />
            </el-form-item>
            <el-form-item label="请假理由" :label-width="formLabelWidth" prop="request_content">
                <el-input type="textarea" row="5" v-model="absentForm.request_content" autocomplete="off" />
            </el-form-item>
        </el-form></OADialog>
</template>
<style scoped>
.button_class {
    margin-top: 5px;
}



.el-space:deep(.el-space__item) {
    width: 100%;
}
</style>