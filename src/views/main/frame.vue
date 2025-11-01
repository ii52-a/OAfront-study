<script setup>
import { ref, computed, reactive } from 'vue'
import { Expand, Fold, SuccessFilled, UserFilled } from '@element-plus/icons-vue'
import { ElCollapseTransition, ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import authHttp from '@/api/authHttp';

const authStore = useAuthStore()
let isCollapse = ref(false);
const router = useRouter()
const asidewidth = computed(() => {
    if (isCollapse.value) {
        return '64px';
    }
    else return '250px'

})
let formLabelWidth = '100px'
const onCollapseSet = () => {
    isCollapse.value = !isCollapse.value
}
const onExit = () => {
    authStore.clearUserToken()
    router.push({ name: 'login' })
}
const dialogVisible = ref(false)
const resetpwd = reactive({
    oldpwd: '',
    pwd1: '',
    pwd2: '',
})
const OnControlResetPwdDialog = () => {
    resetpwd.oldpwd = resetpwd.pwd1 = resetpwd.pwd2 = ''
    dialogVisible.value = true
}
const formTag = ref()
const onSubmit = () => {
    formTag.value.validate(async (vaild, fields) => {
        if (vaild) {
            try {
                await authHttp.resetPwd(resetpwd.oldpwd, resetpwd.pwd1, resetpwd.pwd2)
                ElMessage.success('修改成功!')
                dialogVisible.value = false
            } catch (detail) {
                ElMessage.error(detail)
            }
        } else {
            ElMessage.info("请按要求填写")
        }
    })
}
const rules = reactive({
    oldpwd: [
        { required: true, message: '请输入旧密码', trigger: 'blur' },
        { min: 6, max: 15, message: '密码长度不在范围内', trigger: 'blur' },
    ], pwd1: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 15, message: '密码长度不在范围内', trigger: 'blur' },
    ], pwd2: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 15, message: '密码长度不在范围内', trigger: 'blur' },
    ],

})

</script>
<template>
    <el-container class="container">
        <el-aside class="aside" :width="asidewidth">
            <RouterLink to="/" class="brand">IOA<span v-show="!isCollapse">系统</span></RouterLink>
            <el-menu :router="true" active-text-color="#ffd04b" background-color="#343a40" class="el-menu-vertical-demo"
                default-active="1" text-color="#fff" :collapse="isCollapse" :collapse-transition="false">
                <el-menu-item index="1">
                    <el-icon>
                        <HomeFilled />
                    </el-icon>
                    <span>首页</span>
                </el-menu-item>
                <el-sub-menu index="2">
                    <template #title>
                        <el-icon>
                            <Checked />
                        </el-icon>
                        <span>考勤管理</span>
                    </template>
                    <el-menu-item index="2-1" :route="{ name: 'myabsent' }"><el-icon>
                            <UserFilled />
                        </el-icon><span>个人考勤</span></el-menu-item>
                    <el-menu-item index="2-2" :route="{ name: 'subabsent' }"><el-icon>
                            <User />
                        </el-icon><span>下属考勤</span></el-menu-item>
                </el-sub-menu>
                <el-sub-menu index="3">
                    <template #title>
                        <el-icon>
                            <BellFilled />
                        </el-icon>
                        <span>通知管理</span>
                    </template>
                    <el-menu-item index="3-1"><el-icon>
                            <CirclePlusFilled />
                        </el-icon><span>发布通知</span></el-menu-item>
                    <el-menu-item index="3-2"><el-icon>
                            <List />
                        </el-icon><span>通知列表</span></el-menu-item>
                </el-sub-menu>
                <el-sub-menu index="4">
                    <template #title>
                        <el-icon>
                            <Avatar />
                        </el-icon>
                        <span>员工管理</span>
                    </template>
                    <el-menu-item index="4-1"><el-icon>
                            <CirclePlusFilled />
                        </el-icon><span>新增员工</span></el-menu-item>
                    <el-menu-item index="4-2"><el-icon>
                            <List />
                        </el-icon><span>员工列表</span></el-menu-item>
                </el-sub-menu>
            </el-menu>
        </el-aside>

        <el-container>

            <el-header class="header">
                <div class="left-header"> <el-button :icon="Expand" v-show="isCollapse"
                        @click="onCollapseSet"></el-button>
                    <el-button :icon="Fold" v-show="!isCollapse" @click="onCollapseSet">
                    </el-button>
                </div>
                <el-dropdown>
                    <span class="el-dropdown-link">
                        <el-avatar icon="UserFilled" />
                        <span style="margin-left: 10px;">{{ authStore.user.department.name }}&nbsp;|&nbsp;{{
                            authStore.user.realname
                        }}</span>
                        <el-icon class="el-icon--right">
                            <arrow-down />
                        </el-icon>
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item @click="OnControlResetPwdDialog">修改密码</el-dropdown-item>
                            <el-dropdown-item @click="onExit">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </el-header>
            <el-main class="main">
                <RouterView></RouterView>
            </el-main>
        </el-container>
    </el-container>
    <el-dialog v-model="dialogVisible" title="修改密码" width="500">
        <el-form :model="resetpwd" :rules="rules" ref="formTag">
            <el-form-item label="旧密码" :label-width="formLabelWidth" prop="oldpwd">
                <el-input v-model="resetpwd.oldpwd" autocomplete="off" type="password" />
            </el-form-item>
            <el-form-item label="新密码" :label-width="formLabelWidth" prop="pwd1">
                <el-input v-model="resetpwd.pwd1" autocomplete="off" type="password" />
            </el-form-item>
            <el-form-item label="确认密码" :label-width="formLabelWidth" prop="pwd2">
                <el-input v-model="resetpwd.pwd2" autocomplete="off" type="password" />
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="onSubmit">
                    确认
                </el-button>
            </div>
        </template>
    </el-dialog>
</template>

<style scoped>
.aside .brand {
    font-size: 20px;
    font-weight: 500;
    color: #fff;
    text-decoration: none;
    border-bottom: 1px solid #434a50;
    background-color: #232631;
    height: 60px;
    display: flex;
    justify-content: center;
    align-items: center;
}

.container {
    height: 100vh;
    background-color: #f4f6f9;
}

.aside {
    background-color: #343a40;
    box-shadow: 0 14px 28px rgba(0, 0, 0, 25), 0 10px 10px rgba(0, 0, 0, .22) !important;
}

.header {
    background-color: #fff;
    border: 1px solid #e6e6e6;
    height: 60px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}


.el-dropdown-link {
    display: flex;
    align-items: center;
    cursor: pointer;
}


.el-dropdown-link:focus {
    outline: none !important;
}

.el-menu {
    border-right: none;
}
</style>