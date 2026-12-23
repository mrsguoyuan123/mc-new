<template>
	<view class="page-csMine">
		<view class="status-bar" :style="{ height: (statusBarHeight || 0) + 'px' }"></view>
		<view class="custom-nav" :style="{ top: statusBarHeight + 'px' }">

			<view class="nav-back" @click="handleBack()">
				<u-icon name="arrow-left" color="#222" size="36rpx"></u-icon>
			</view>
			<view class="nav-heading">
				<text class="nav-title">我的</text>
				<text class="nav-subtitle">{{ isEditing ? '修改后请点击保存' : '完善个人健康档案' }}</text>
			</view>
			<view class="nav-action" :class="{ 'is-disabled': saving || avatarUploading }" @click="handleNavAction">
				<u-icon :name="isEditing ? 'checkmark' : 'edit-pen'" color="#ffffff" size="30rpx"></u-icon>
				<text>{{ isEditing ? '保存' : '编辑' }}</text>
			</view>
			<view class="menu-space" :style="{ width: menuButton.width + 'px' }"></view>
		</view>
		<view class="content-wrap">
			<!-- 顶部渐变区域 -->
			<view class="top-wrap">
				<view class="user-info">
					<view class="avatar" @click="handleAvatarClick">
						<image v-if="avatarDisplay && !avatarError" class="avatar-image" :src="avatarDisplay"
							mode="aspectFill" @error="handleAvatarError"></image>
						<u-icon v-else name="account-fill" color="#2563eb" size="58rpx"></u-icon>
						<view v-if="isEditing" class="camera-badge">
							<u-loading-icon v-if="avatarUploading" color="#ffffff" size="18"></u-loading-icon>
							<u-icon v-else name="camera-fill" color="#ffffff" size="24rpx"></u-icon>
						</view>
					</view>
					<view class="user-right">
						<view class="name-row">
							<text class="username">{{ formatEmpty(form.name, '暂无') }}</text>

						</view>
						<view class="u-flex align-center flex-start">
							<view v-if="userList.title" class="badge badge-blue">{{ userList.title }}</view>
							<view class="meta font-info">{{ userList.hospitalName || '系统客服' }}</view>
						</view>
					</view>
				</view>

			</view>
			<view class="card-row">
				<view class="form-item">
					<view class="label">姓名</view>
					<input v-if="isEditing" v-model="form.name" class="value" placeholder="请输入姓名"
						placeholder-class="input-placeholder" maxlength="30" />
					<view v-else class="value">{{ formatEmpty(form.name, '暂无') }}</view>
				</view>
				<view class="form-item">
					<view class="label">联系手机</view>
					<input v-if="isEditing" class="value" v-model="form.phone" type="number" maxlength="11"
						placeholder="请输入手机号" placeholder-class="input-placeholder" />
					<view v-else class="value">{{ formatEmpty(form.phone, '暂无') }}</view>
				</view>
				<!-- <view class="form-item">
					<view class="label">实名状态</view>

					<view class="value">已认证</view>
				</view> -->

				<view v-if="isEditing" class="edit-action-row">
					<view class="cancel-edit-btn" @click="cancelEdit">取消</view>
					<view class="save-edit-btn" :class="{ 'is-disabled': saving || avatarUploading }"
						@click="submitProfile">{{ saving ? '保存中...' : '保存资料' }}</view>
				</view>
			</view>
			<!-- <view class="btn-group">
				<view class="func-btn" @click="showComingSoon('科室通知')">科室通知</view>
				<view class="func-btn" @click="showComingSoon('隐私')">隐私</view>
				<view class="func-btn" @click="showComingSoon('帮助')">帮助</view>
			</view> -->

			<!-- <view class="info-wrapper">
				<view class="info-line">
					<view class="left">版本更新</view>
					<view class="right">v1.1.1</view>
				</view>
				<view class="info-line">
					<view class="left">清除缓存</view>
					<view class="right">12.4MB</view>
				</view>
				<view class="info-line">
					<view class="left">注销账户</view>
					<view class="right">v2.4.0 (Prod)</view>
				</view>
			</view> -->
			<!-- 退出登录按钮 -->
			<view class="logout-btn" @click="logOut()">退出登录 </view>
		</view>
		<myTabbar :current="2"></myTabbar>
	</view>
</template>
<script>
import myTabbar from "@/components/myTabbar.vue";
import {
	getMeAccountProfileApi,
	putMeAccountProfileApi,
	postFilesUploadApi,
	postAuthLogoutApi,
	buildFileAccessUrl
} from '@/api/frontApikit.js'
import { formatEmpty } from '@/common/format.js'
import { mapState } from 'vuex'
export default {
	components: {
		myTabbar
	},
	data() {

		return {
			userList: {},
			logoutLoading: false,
			saveLoading: false,
			profileLoading: false,
			saving: false,
			isEditing: false,
			avatarUploading: false,
			avatarError: false,
			editSnapshot: null,
			form: {
				avatar: '',
				name: '',
				gender: '',
				phone: '',
				email: '',
				hospitalId: null,
				hospitalName: '',
				departmentId: null,
				departmentName: '',
				title: '',
				specialty: '',
				bio: '',
				certified: false,
				prescriptionSignEnabled: 0
			},

		}
	},
	computed: {
		...mapState([
			'statusBarHeight',
			'menuButton',
			'safeMenuWidth'
		]),
		avatarDisplay() {
			return this.resolveAvatarUrl(this.form.avatar)
		}
	},
	onLoad() {
		this.loadProfile()
	},
	methods: {
		// 读取本地登录信息，兼容字符串和对象两种缓存格式
		readCurrentUser() {
			try {
				const raw = uni.getStorageSync('userInfo')
				if (!raw) return {}
				return typeof raw === 'string' ? JSON.parse(raw) : raw
			} catch (error) {
				return {}
			}
		},

		onGenderChange(e) {
			const options = ['男', '女']
			this.form.gender = options[Number(e.detail.value)] || ''
			this.userList.gender = this.form.gender
		},

		formatEmpty,
		handleBack() {
			const pages = getCurrentPages()
			if (pages.length > 1) {
				uni.navigateBack({ delta: 1 })
			} else {
				uni.reLaunch({ url: '/pages/index/home' })
			}
		},
		enterEdit() {
			if (this.isEditing || this.saving || this.avatarUploading) return
			this.editSnapshot = JSON.parse(JSON.stringify(this.form))
			this.isEditing = true
		},
		handleNavAction() {
			if (this.saving || this.avatarUploading) return
			if (this.isEditing) {
				this.submitProfile()
			} else {
				this.enterEdit()
			}
		},
		async submitProfile() {
			if (this.saving || this.avatarUploading) return
			const message = this.validateProfile()
			if (message) {
				uni.showToast({ title: message, icon: 'none' })
				return
			}
			this.saving = true
			this.saveLoading = true
			uni.showLoading({ title: '保存中...', mask: true })
			try {
				const payload = {
					name: String(this.form.name || '').trim(),
					phone: String(this.form.phone || '').trim()
				}
				await putMeAccountProfileApi(payload)
				const profile = this.normalizeProfile(Object.assign({}, this.form, payload))
				this.applyProfile(profile)
				this.isEditing = false
				this.editSnapshot = null
				uni.showToast({ title: '保存成功', icon: 'success' })
			} catch (error) {
				uni.showModal({
					title: '保存失败',
					content: (error && error.message) || '请稍后重试',
					showCancel: false
				})
			} finally {
				this.saving = false
				this.saveLoading = false
				uni.hideLoading()
			}
		},
		cancelEdit() {
			if (this.saving || this.avatarUploading) return
			const uploadedAvatar = this.form.avatar
			if (this.editSnapshot) {
				this.form = this.normalizeProfile(this.editSnapshot)
				this.form.avatar = uploadedAvatar
				this.userList = Object.assign({}, this.userList, this.form)
			}
			this.isEditing = false
			this.editSnapshot = null
			this.avatarError = false
		},

		async loadProfile() {
			if (this.profileLoading) return
			this.profileLoading = true
			const localProfile = this.normalizeProfile(this.readCurrentUser())
			this.applyProfile(localProfile)
			try {
				const res = await getMeAccountProfileApi()
				const profile = this.normalizeProfile(res, this.form)
				this.applyProfile(profile)
			} catch (error) {
				console.warn('[systemCustomerService] 员工资料加载失败', error)
			} finally {
				this.profileLoading = false
			}
		},
		applyProfile(profile) {
			this.form = this.normalizeProfile(profile)
			this.userList = Object.assign({}, this.userList, this.form)
			this.avatarError = false
			this.syncStoredProfile(this.form)
		},

		normalizeProfile(source, fallback) {
			const raw = source || {}
			const profile = raw.profile || raw.account || raw.staff || raw.userInfo || raw.user ||
				(raw.data && typeof raw.data === 'object' ? raw.data : raw)
			const form = Object.assign(this.createEmptyProfile(), fallback || {})
			const keys = Object.keys(form)
			keys.forEach(key => {
				const value = profile[key]
				if (value !== undefined && value !== null) form[key] = value
			})
			form.avatar = this.extractAvatar(profile) || form.avatar
			form.name = profile.name || profile.doctorName || profile.realName || profile.nickname || profile.username || form.name
			form.phone = profile.phone || profile.mobile || profile.contactPhone || form.phone
			form.email = profile.email || profile.hospitalEmail || form.email
			form.hospitalId = profile.hospitalId || profile.hospital_id || form.hospitalId
			form.hospitalName = profile.hospitalName || profile.hospital || form.hospitalName
			form.departmentId = profile.departmentId || profile.department_id || form.departmentId
			form.departmentName = profile.departmentName || profile.department || profile.deptName || form.departmentName
			form.title = profile.title || profile.jobTitle || profile.position || form.title
			form.gender = this.normalizeGender(profile.gender || profile.sex)
			form.certified = profile.certified === true || profile.certified === 1 || profile.certified === '1' || profile.status === 'ENABLED'
			form.prescriptionSignEnabled = this.toNumber(profile.prescriptionSignEnabled || profile.prescriptionSign)
			return form
		},

		createEmptyProfile() {
			return {
				avatar: '',
				name: '',
				gender: '',
				phone: '',
				email: '',
				hospitalId: null,
				hospitalName: '',
				departmentId: null,
				departmentName: '',
				title: '',
				specialty: '',
				bio: '',
				certified: false,
				prescriptionSignEnabled: 0
			}
		},

		normalizeGender(value) {
			if (value === '男' || value === 'MALE' || value === 1 || value === '1') return '男'
			if (value === '女' || value === 'FEMALE' || value === 2 || value === '2') return '女'
			return ''
		},

		toNumber(value) {
			const number = Number(value)
			return Number.isFinite(number) ? number : 0
		},

		validateProfile() {
			if (!this.form.name || !this.form.name.trim()) return '请填写姓名'
			if (this.form.phone && !/^1\d{10}$/.test(this.form.phone)) return '请输入正确的手机号'
			return ''
		},
		extractAvatar(data) {
			if (!data) return ''
			if (typeof data === 'string') return data.trim()
			if (typeof data !== 'object') return ''
			return data.avatar || data.avatarUrl || data.headImg || data.headImage ||
				data.fileUrl || data.url || data.path || ''
		},
		resolveAvatarUrl(value) {
			const avatar = this.extractAvatar(value)
			if (!avatar || typeof avatar !== 'string') return ''
			const path = avatar.trim()
			if (!path || /^(https?:|wss?:|wxfile:|blob:|data:)/i.test(path)) return path
			if (path.indexOf('/api/') === 0) {
				const apiBase = buildFileAccessUrl('')
				const origin = apiBase.replace(/\/api\/v\d+\/?$/, '')
				return origin + path
			}
			if (/^(files|uploads|avatar)\//i.test(path)) {
				return buildFileAccessUrl('/' + (path.indexOf('avatar/') === 0 ? 'files/' : '') + path)
			}
			return buildFileAccessUrl(path.charAt(0) === '/' ? path : '/' + path)
		},
		handleAvatarError() {
			this.avatarError = true
		},
		handleAvatarClick() {
			if (!this.isEditing || this.avatarUploading || this.saving) return
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: result => {
					const filePath = result.tempFilePaths && result.tempFilePaths[0]
					const file = result.tempFiles && result.tempFiles[0]
					if (!filePath) return
					const cleanPath = filePath.split('?')[0]
					const extension = cleanPath.indexOf('.') > -1 ? cleanPath.split('.').pop().toLowerCase() : ''
					if (extension && ['jpg', 'jpeg', 'png'].indexOf(extension) === -1) {
						uni.showToast({ title: '仅支持 JPG、JPEG、PNG 格式', icon: 'none' })
						return
					}
					if (file && file.size && file.size > 20 * 1024 * 1024) {
						uni.showToast({ title: '头像不能超过20MB', icon: 'none' })
						return
					}
					this.uploadAvatar(filePath)
				},
				fail: error => {
					if (error && /cancel/i.test(String(error.errMsg || ''))) return
					uni.showToast({ title: '选择头像失败，请检查相册或相机权限', icon: 'none' })
				}
			})
		},
		extractUploadedFileUrl(result) {
			if (!result) return ''
			if (typeof result === 'string') return result.trim()
			if (Array.isArray(result)) {
				for (let index = 0; index < result.length; index++) {
					const url = this.extractUploadedFileUrl(result[index])
					if (url) return url
				}
				return ''
			}
			if (typeof result !== 'object') return ''
			const keys = ['url', 'fileUrl', 'avatarUrl', 'accessUrl', 'downloadUrl', 'path', 'filePath']
			for (let index = 0; index < keys.length; index++) {
				const value = result[keys[index]]
				if (typeof value === 'string' && value.trim()) return value.trim()
			}
			if (result.dir && result.filename) {
				return String(result.dir).replace(/\/$/, '') + '/' + result.filename
			}
			const nestedKeys = ['data', 'file', 'avatar', 'result']
			for (let index = 0; index < nestedKeys.length; index++) {
				if (result[nestedKeys[index]] && result[nestedKeys[index]] !== result) {
					const url = this.extractUploadedFileUrl(result[nestedKeys[index]])
					if (url) return url
				}
			}
			return ''
		},
		async uploadAvatar(filePath) {
			this.avatarUploading = true
			uni.showLoading({ title: '头像上传中...', mask: true })
			try {
				const uploadResult = await postFilesUploadApi({
					filePath,
					name: 'file',
					dir: 'avatar'
				})
				const avatar = this.extractUploadedFileUrl(uploadResult)
				if (!avatar) throw new Error('头像上传地址解析失败')
				await putMeAccountProfileApi({ avatar })
				this.form.avatar = avatar
				this.userList.avatar = avatar
				this.avatarError = false
				this.syncStoredProfile(this.form)
				uni.showToast({ title: '头像更新成功', icon: 'success' })
			} catch (error) {
				uni.showModal({
					title: '上传失败',
					content: (error && error.message) || '请稍后重试',
					showCancel: false
				})
			} finally {
				this.avatarUploading = false
				uni.hideLoading()
			}
		},
		syncStoredProfile(profile) {
			const stored = this.readCurrentUser()
			uni.setStorageSync('userInfo', Object.assign({}, stored, profile))
		},

		showComingSoon(name) {
			uni.showToast({ title: `${name}功能暂未开放`, icon: 'none' })
		},
		logOut() {
			uni.showModal({
				title: '提示',
				content: '确认退出登录？',
				success: async (res) => {
					if (res.confirm) {
						await this.requestLogout()
					}
				}
			})
		},
		async requestLogout() {
			if (this.logoutLoading) return
			this.logoutLoading = true
			let logoutFailed = false
			uni.showLoading({
				title: '退出中...',
				mask: true
			})
			try {
				const refreshToken = uni.getStorageSync('refreshToken')
				await postAuthLogoutApi(refreshToken ? {
					refreshToken
				} : {})
			} catch (error) {
				logoutFailed = true
				uni.showToast({
					title: '退出失败，已清空登录状态',
					icon: 'none',
					duration: 800
				})
			} finally {
				uni.removeStorageSync('accessToken')
				uni.removeStorageSync('refreshToken')
				uni.removeStorageSync('userInfo')
				this.logoutLoading = false
				uni.hideLoading()
				setTimeout(() => {
					uni.reLaunch({
						url: '/pages/index/login'
					})
				}, logoutFailed ? 600 : 0)
			}
		}
	}
}
</script>
<style scoped>
.page-csMine {
	background-color: #eef0f6;
	max-width: 500px;
	margin: 0 auto;
	padding: 0;
	min-height: 100vh;
	box-sizing: border-box;
	padding-bottom: calc(120rpx + var(--safe-area-inset-bottom));
	padding-top: calc(var(--status-bar, 0px) + 88rpx);
	/* padding-top: calc(60rpx + var(--status-bar-height)); */
	position: relative;
}

.content-wrap {
	flex: 1;
	padding: 0 30rpx;
}

.status-bar {
	width: 100%;
	background: #ffffff;
}

.custom-nav {
	height: 88rpx;
	padding: 0 24rpx;
	background: #ffffff;
	display: flex;
	align-items: center;
	box-sizing: border-box;
}

.nav-back {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	flex-shrink: 0;
}

.nav-heading {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.nav-title {
	font-size: 30rpx;
	line-height: 44rpx;
	font-weight: 700;
	color: #151922;
}

.nav-subtitle {
	margin-top: 4rpx;
	font-size: 20rpx;
	line-height: 28rpx;
	color: #9aa1ad;
}

.nav-action {
	min-width: 132rpx;
	height: 60rpx;
	padding: 0 22rpx;
	border-radius: 10rpx;
	background: #2563eb;
	color: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	box-sizing: border-box;
}

.nav-action text {
	margin-left: 8rpx;
	font-size: 24rpx;
	font-weight: 600;
}

.menu-space {
	height: 1px;
	flex-shrink: 0;
}

.is-disabled {
	opacity: 0.6;
}

.content-wrap {
	padding-top: 22rpx;
}

.avatar {
	width: 112rpx;
	height: 112rpx;
	border-radius: 50%;
	margin-right: 22rpx;
	border: 4rpx solid #fff;
	overflow: visible;
	flex-shrink: 0;
	background: #eaf2ff;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.12);
}

.avatar-image {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	display: block;
}

.camera-badge {
	position: absolute;
	right: -4rpx;
	bottom: -4rpx;
	width: 46rpx;
	height: 46rpx;
	border-radius: 50%;
	background: #2563eb;
	border: 4rpx solid #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
}

.user-info {
	display: flex;
	align-items: center;
	min-width: 0;
}

.user-info .username {
	font-size: 36rpx;
	font-weight: 700;
	display: block;
	margin-bottom: 14rpx;
	color: #172033;
}

.user-right {
	flex: 1;
	min-width: 0;
}

.meta {
	font-size: 22rpx;
	color: #667085;
	min-width: 0;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.badge {
	flex-shrink: 0;
	padding: 4rpx 12rpx;
	margin-right: 10rpx;
	border-radius: 8rpx;
	font-size: 20rpx;
	font-weight: 600;
	line-height: 28rpx;
	transform: none;
	box-sizing: border-box;
}

.name-row {
	display: flex;
	align-items: center;
}

.username {
	font-size: 38rpx;
	font-weight: 600;
}


.top-wrap {
	position: relative;
	padding: 30rpx;
	border: 1rpx solid #edf1f7;
	border-radius: 24rpx;
	background: radial-gradient(circle at top right, #eef4ff, #ffffff 68%);
	box-shadow: 0 10rpx 28rpx rgba(31, 41, 55, 0.05);
	box-sizing: border-box;
}

.edit-btn,
.cancel-btn,
.save-btn {
	height: 60rpx;
	line-height: 60rpx;
	padding: 0 26rpx;
	border-radius: 999rpx;
	font-size: 24rpx;
	font-weight: 600;
	text-align: center;
	box-sizing: border-box;
}

.edit-btn,
.save-btn {
	color: #2563eb;
	background: #eaf2ff;
}

.cancel-btn {
	color: #667085;
	background: #f5f7fb;
	margin-right: 14rpx;
}

.edit-btn {
	position: absolute;
	top: 28rpx;
	right: 28rpx;
}

.action-group {
	position: absolute;
	top: 28rpx;
	right: 28rpx;
	display: flex;
	align-items: center;
}

/* 退出登录 */
.logout-btn {
	text-align: center;
	font-size: 26rpx;
	height: 70rpx;
	margin-top: 60rpx;
	line-height: 70rpx;
	background-color: #fff;
	border-radius: 20rpx;
	/* position: absolute;
	bottom: 120rpx;
	left: 30rpx;
	right: 30rpx; */
}


.card-row {
	background: #fff;
	margin: 22rpx 0 0;
	border-radius: 24rpx;
	padding: 32rpx;
	box-shadow: 0 10rpx 28rpx rgba(31, 41, 55, 0.04);
	box-sizing: border-box;
}

.card-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 32rpx;
	font-weight: 700;
	color: #172033;
	margin-bottom: 12rpx;
}

.cert-tag {
	padding: 6rpx 14rpx;
	border-radius: 999rpx;
	background: #ecfdf3;
	color: #16a34a;
	font-size: 22rpx;
	font-weight: 600;
}

.form-item {
	display: flex;
	align-items: flex-start;
	padding: 14rpx 0;
	border-bottom: 1rpx solid #edf1f7;
}

.form-item:last-child {
	border-bottom: 0;
}

.textarea-item {
	flex-direction: column;
}

.label {
	width: 190rpx;
	flex-shrink: 0;
	color: #909399;
	font-size: 24rpx;
	line-height: 48rpx;
}

.textarea-item .label {
	width: auto;
	margin-bottom: 14rpx;
}

.value {
	flex: 1;
	min-width: 0;
	font-size: 26rpx;
	height: 48rpx;
	line-height: 48rpx;
	color: #172033;
}

input.value {
	min-width: 0;
	font-size: 26rpx;
	height: 48rpx;
	line-height: 48rpx;
	color: #172033;
}

.input-placeholder {
	color: #b0b7c3;
}

.edit-action-row {
	display: flex;
	justify-content: flex-end;
	padding-top: 28rpx;
}

.cancel-edit-btn,
.save-edit-btn {
	font-size: 24rpx;


	min-width: 132rpx;
	height: 60rpx;
	padding: 0 22rpx;
	border-radius: 10rpx;

	color: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	/* box-shadow: 0 8rpx 20rpx rgba(21, 93, 252, 0.2); */
}

.cancel-edit-btn {
	margin-right: 18rpx;
	color: #667085;
	background: #f2f4f7;
}

.save-edit-btn {
	color: #ffffff;
	background: #2563eb;
}

textarea.value {
	font-size: 26rpx;
	width: 100%;
	min-height: 110rpx;
	padding: 12rpx 16rpx;
	background: #f8fafc;
	border-radius: 12rpx;
	box-sizing: border-box;
}

.btn-group {
	display: flex;
	margin: 22rpx 0;
	gap: 18rpx;
}

.func-btn {
	flex: 1;
	text-align: center;
	background: #fff;
	color: #2563eb;
	padding: 26rpx 0;
	border-radius: 18rpx;
	font-size: 25rpx;
	font-weight: 600;
	box-shadow: 0 10rpx 28rpx rgba(31, 41, 55, 0.04);
}

.info-wrapper {
	border-radius: 18rpx;
	background: #fff;


}

.info-line {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20rpx;
	padding: 28rpx 30rpx;
	border-bottom: 1rpx solid #edf1f7;


	box-sizing: border-box;
	font-size: 26rpx;
}

.left {
	flex-shrink: 0;
	color: #344054;
}

.right {
	min-width: 0;
	color: #98a2b3;
	text-align: right;
}
</style>
<style>
uni-page-body {
	overflow-x: hidden !important;
}
</style>
