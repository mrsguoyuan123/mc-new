<template>
	<view class="page-profile">
		<view class="status-bar" :style="{ height: (statusBarHeight || 0) + 'px' }"></view>
		<view class="custom-nav" :style="{ top: statusBarHeight + 'px' }">
			
			<view class="nav-back" @click="handleBack()">
					<u-icon name="arrow-left" color="#222" size="36rpx"></u-icon>
				</view>
			<view class="nav-heading">
				<text class="nav-title">我的</text>
				<text class="nav-subtitle">{{ isEditing ? '修改后请点击保存' : '完善个人健康档案' }}</text>
			</view>
			<view class="nav-action" :class="{ 'is-disabled': saving }" @click="handleNavAction">
				<u-icon :name="isEditing ? 'checkmark' : 'edit-pen'" color="#ffffff" size="30rpx"></u-icon>
				<text>{{ isEditing ? '保存' : '编辑' }}</text>
			</view>
			<view class="menu-space" :style="{ width: menuButton.width + 'px' }"></view>
		</view>

		<view class="page-content">
			<view class="profile-hero">
				<view class="hero-circle hero-circle-one"></view>
				<view class="hero-circle hero-circle-two"></view>
				<view class="avatar-box" @click="handleAvatarClick">
					<image v-if="avatarDisplay && !avatarError" class="avatar-image" :src="avatarDisplay"
						mode="aspectFill" @error="onAvatarError"></image>
					<view v-else class="avatar-default">
						<u-icon name="account" color="#ffffff" size="76rpx"></u-icon>
					</view>
					<view v-if="isEditing" class="camera-badge">
						<u-loading-icon v-if="avatarUploading" color="#ffffff" size="20"></u-loading-icon>
						<u-icon v-else name="camera-fill" color="#ffffff" size="28rpx"></u-icon>
					</view>
				</view>
				<view class="hero-info">
					<text class="hero-name">{{ formatEmpty(form.name) }}</text>
					<text class="hero-desc">个人健康资料</text>
				</view>
			</view>

			<view class="edit-tip">{{ isEditing ? '点击头像可更换照片，选择后自动上传' : '点击任意资料行或右上角“编辑”即可修改个人信息' }}</view>

			<view class="info-card">
				<view class="card-header">
					<text class="card-title">基本信息</text>
					<text class="card-caption">用于健康管理团队识别与联系</text>
				</view>

				<view class="info-row" @click="handleRowClick('name')">
					<view class="row-icon icon-blue">
						<u-icon name="account" color="#155dfc" size="38rpx"></u-icon>
					</view>
					<view class="row-body">
						<text class="row-label">姓名</text>
						<text v-if="!isEditing" class="row-value">{{ formatEmpty(form.name) }}</text>
						<input v-else v-model="form.name" class="row-input" placeholder="请输入姓名"
							placeholder-class="input-placeholder" maxlength="30" :focus="focusField === 'name'"
							@blur="focusField = ''" />
					</view>
				</view>

				<view class="info-row" @click="handleRowClick('gender')">
					<view class="row-icon icon-cyan">
						<u-icon name="heart" color="#155dfc" size="38rpx"></u-icon>
					</view>
					<view class="row-body">
						<text class="row-label">性别</text>
						<view v-if="isEditing" class="row-input row-select">
							<text class="row-select-text">{{ formatEmpty(form.gender, '请选择性别') }}</text>
							<u-icon name="arrow-down" color="#252a34" size="28rpx"></u-icon>
						</view>
						<text v-else class="row-value">{{ formatEmpty(form.gender) }}</text>
					</view>
					<u-icon v-if="!isEditing" name="arrow-right" color="#b7bdc8" size="26rpx"></u-icon>
				</view>

				<view class="info-row" @click="handleRowClick('age')">
					<view class="row-icon icon-blue">
						<u-icon name="account-fill" color="#155dfc" size="38rpx"></u-icon>
					</view>
					<view class="row-body">
						<text class="row-label">年龄</text>
						<text v-if="!isEditing" class="row-value">{{ formatEmpty(form.age) }}</text>
						<input v-else v-model="form.age" class="row-input" type="number" placeholder="请输入年龄"
							placeholder-class="input-placeholder" maxlength="3" :focus="focusField === 'age'"
							@blur="focusField = ''" />
					</view>
				</view>

				<view class="info-row" @click="handleRowClick('region')">
					<view class="row-icon icon-blue">
						<u-icon name="map" color="#155dfc" size="38rpx"></u-icon>
					</view>
					<view class="row-body">
						<text class="row-label">地区</text>
						<text v-if="!isEditing" class="row-value">{{ formatEmpty(form.region) }}</text>
						<input v-else v-model="form.region" class="row-input" placeholder="请输入地区"
							placeholder-class="input-placeholder" maxlength="100" :focus="focusField === 'region'"
							@blur="focusField = ''" />
					</view>
				</view>

				<!-- <view class="medical-entry" @click="routeTo">
					<view class="medical-entry-main">
						<u-icon name="order" color="#155dfc" size="32rpx"></u-icon>
						<text>术后病历查询</text>
					</view>
					<u-icon name="arrow-right" color="#909399" size="24rpx"></u-icon>
				</view> -->
			</view>

			<view v-if="isEditing" class="edit-actions">
				<button class="action-button cancel-button" :disabled="saving || avatarUploading"
					@click="cancelEdit">取消修改</button>
				<button class="action-button save-button" :loading="saving" :disabled="saving || avatarUploading"
					@click="submitProfile">保存资料</button>
			</view>

			<view class="logout-entry" :class="{ 'is-disabled': logoutLoading }" @click="logOut">退出当前账号</view>
			<myTabbar :current="3"></myTabbar>
		</view>

		<u-action-sheet :show="showSex" :actions="actions" title="请选择性别" @close="showSex = false"
			@select="sexSelect"></u-action-sheet>
	</view>
</template>

<script>
import {
	getMeProfileApi,
	putMeProfileApi,
	postMeProfileAvatarApi,
	postAuthLogoutApi,
	buildFileAccessUrl
} from '@/api/frontApikit.js'
import myTabbar from '@/components/myTabbar.vue'
import { formatEmpty } from '@/common/format.js'
import { mapState } from 'vuex'

function createEmptyProfile() {
	return {
		id: null,
		name: '',
		avatar: '',
		gender: '',
		age: '',
		phone: '',
		region: '',
		surgeryRegion: '',
		hospitalId: null,
		departmentId: null,
		doctorId: null,
		attendingDoctorId: null,
		surgeryType: '',
		surgeryDate: '',
		diseaseIntro: '',
		heightCm: null,
		weightKg: null,
		tagsJson: ''
	}
}

export default {
	options: {
		styleIsolation: 'shared'
	},
	components: {
		myTabbar
	},
	computed: {
		...mapState([
			'statusBarHeight',
			'menuButton',
			'safeMenuWidth'
		]),
		avatarDisplay() {
			return this.resolveAvatarUrl(this.avatarPath)
		}
	},
	data() {
		return {
			isEditing: false,
			showSex: false,
			saving: false,
			avatarUploading: false,
			logoutLoading: false,
			avatarError: false,
			avatarPath: '',
			focusField: '',
			editSnapshot: null,
			meProfile: null,
			form: createEmptyProfile(),
			actions: [{
				name: '男'
			}, {
				name: '女'
			}]
		}
	},
	onLoad() {
		this.fetchProfile()
	},
	methods: {
		formatEmpty,
		extractAvatar(data) {
			if (!data) return ''
			if (typeof data === 'string') return data
			return data.avatar || data.avatarUrl || data.headImg || data.headImage ||
				data.fileUrl || data.url || data.path || ''
		},
		resolveAvatarUrl(value) {
			const avatar = this.extractAvatar(value)
			if (!avatar) return ''
			const path = String(avatar).trim()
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
		async fetchProfile() {
			try {
				const result = await getMeProfileApi()
				const profile = result && result.data ? result.data : (result || {})
				this.meProfile = profile
				this.form = Object.assign(createEmptyProfile(), profile)
				this.avatarPath = this.extractAvatar(profile)
				this.avatarError = false
			} catch (e) {
				uni.showModal({
					title: '获取失败',
					content: e.message || '患者信息加载失败，请稍后重试',
					showCancel: false
				})
			}
		},
		enterEdit(field) {
			if (this.isEditing || this.saving) return
			this.editSnapshot = Object.assign({}, this.form)
			this.isEditing = true
			this.$nextTick(() => {
				if (field === 'gender') {
					this.showSex = true
					return
				}
				if (field) this.focusField = field
			})
		},
		handleRowClick(field) {
			if (!this.isEditing) {
				this.enterEdit(field)
				return
			}
			if (field === 'gender') {
				uni.hideKeyboard()
				this.showSex = true
				return
			}
			this.focusField = field
		},
		handleNavAction() {
			if (this.saving || this.avatarUploading) return
			if (this.isEditing) {
				this.submitProfile()
			} else {
				this.enterEdit()
			}
		},
		sexSelect(event) {
			this.form.gender = event.name
			this.showSex = false
		},
		cancelEdit() {
			if (this.saving || this.avatarUploading) return
			if (this.editSnapshot) {
				this.form = Object.assign(createEmptyProfile(), this.editSnapshot)
			}
			this.isEditing = false
			this.showSex = false
			this.focusField = ''
			this.editSnapshot = null
		},
		validateProfile() {
			const name = String(this.form.name || '').trim()
			const gender = String(this.form.gender || '').trim()
			const ageValue = String(this.form.age === null || this.form.age === undefined ? '' : this.form.age).trim()
			const age = Number(ageValue)
			const region = String(this.form.region || '').trim()
			if (!name) return '请填写姓名'
			if (!gender) return '请选择性别'
			if (!ageValue || !Number.isInteger(age) || age <= 0 || age > 150) return '请输入正确年龄'
			if (!region) return '请输入地区'
			return ''
		},
		toNullableNumber(value) {
			if (value === null || value === undefined || value === '') return null
			const numberValue = Number(value)
			return isNaN(numberValue) ? null : numberValue
		},
		async submitProfile() {
			if (this.saving || this.avatarUploading) return
			const errorMessage = this.validateProfile()
			if (errorMessage) {
				uni.showToast({
					title: errorMessage,
					icon: 'none'
				})
				return
			}
			const userInfo = this.form
			const original = this.meProfile || {}
			this.saving = true
			try {
				const payload = {
					id: userInfo.id,
					name: String(userInfo.name || '').trim(),
					gender: String(userInfo.gender || '').trim(),
					age: Number(userInfo.age),
					phone: userInfo.phone || original.phone || '',
					region: String(userInfo.region || '').trim(),
					surgeryRegion: userInfo.surgeryRegion || original.surgeryRegion || '',
					hospitalId: userInfo.hospitalId !== undefined ? userInfo.hospitalId : original.hospitalId,
					departmentId: userInfo.departmentId !== undefined ? userInfo.departmentId : original.departmentId,
					doctorId: userInfo.doctorId !== undefined ? userInfo.doctorId : original.doctorId,
					surgeryType: userInfo.surgeryType || original.surgeryType || '',
					surgeryDate: userInfo.surgeryDate || original.surgeryDate || null,
					diseaseIntro: userInfo.diseaseIntro || original.diseaseIntro || '',
					heightCm: this.toNullableNumber(userInfo.heightCm),
					weightKg: this.toNullableNumber(userInfo.weightKg)
				}
				await putMeProfileApi(payload)
				uni.showToast({
					title: '保存成功',
					icon: 'success'
				})
				this.isEditing = false
				this.editSnapshot = null
				this.focusField = ''
				await this.fetchProfile()
			} catch (e) {
				uni.showModal({
					title: '保存失败',
					content: e.message || '请稍后重试',
					showCancel: false
				})
			} finally {
				this.saving = false
			}
		},
		handleAvatarClick() {
			if (!this.isEditing || this.avatarUploading || this.saving) return
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (result) => {
					const filePath = result.tempFilePaths && result.tempFilePaths[0]
					const file = result.tempFiles && result.tempFiles[0]
					if (!filePath) return
					const cleanPath = filePath.split('?')[0]
					const extension = cleanPath.indexOf('.') > -1 ? cleanPath.split('.').pop().toLowerCase() : ''
					if (extension && ['jpg', 'jpeg', 'png'].indexOf(extension) === -1) {
						uni.showToast({
							title: '仅支持 JPG、JPEG、PNG 格式',
							icon: 'none'
						})
						return
					}
					if (file && file.size && file.size > 20 * 1024 * 1024) {
						uni.showToast({
							title: '头像不能超过20MB',
							icon: 'none'
						})
						return
					}
					this.uploadAvatar(filePath)
				}
			})
		},
		async uploadAvatar(filePath) {
			this.avatarUploading = true
			uni.showLoading({
				title: '上传中...',
				mask: true
			})
			try {
				const result = await postMeProfileAvatarApi({
					filePath
				})
				const avatar = this.extractAvatar(result)
				if (avatar) {
					this.avatarPath = avatar
					this.avatarError = false
				} else {
					await this.refreshAvatar()
				}
				if (this.meProfile) this.meProfile.avatar = this.avatarPath
				uni.showToast({
					title: '头像更新成功',
					icon: 'success'
				})
			} catch (e) {
				uni.showModal({
					title: '上传失败',
					content: e.message || '请稍后重试',
					showCancel: false
				})
			} finally {
				this.avatarUploading = false
				uni.hideLoading()
			}
		},
		async refreshAvatar() {
			const result = await getMeProfileApi()
			const profile = result && result.data ? result.data : (result || {})
			this.avatarPath = this.extractAvatar(profile)
			this.avatarError = false
		},
		onAvatarError() {
			this.avatarError = true
		},
		routeTo() {
			this.$safeJump('/components/medicalRecord.vue')
		},
		handleBack() {
			const pages = getCurrentPages()
			if (pages.length > 1) {
				uni.navigateBack({
					delta: 1
				})
			} else {
				uni.reLaunch({
					url: '/pages/index/home'
				})
			}
		},
		logOut() {
			if (this.logoutLoading) return
			uni.showModal({
				title: '提示',
				content: '确定退出当前账号？',
				success: async (result) => {
					if (result.confirm) await this.requestLogout()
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
			} catch (e) {
				logoutFailed = true
			} finally {
				uni.removeStorageSync('accessToken')
				uni.removeStorageSync('refreshToken')
				uni.removeStorageSync('userInfo')
				uni.removeStorageSync('token')
				this.logoutLoading = false
				uni.hideLoading()
				setTimeout(() => {
					uni.reLaunch({
						url: '/pages/index/login'
					})
				}, logoutFailed ? 300 : 0)
			}
		}
	}
};
</script>

<style scoped>
page {
	background: #f7f8fa;
}

.page-profile {
	min-height: 100vh;
	background: #f7f8fa;
	padding-bottom: calc(140rpx + env(safe-area-inset-bottom));
	padding-top: calc(var(--status-bar, 0px) + 88rpx);
    box-sizing: border-box;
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

.nav-close {
	width: 68rpx;
	height: 68rpx;
	border-radius: 50%;
	background: #f7f8fa;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}
.nav-back {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: flex-start;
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
	background: #155dfc;
	color: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	box-shadow: 0 8rpx 20rpx rgba(21, 93, 252, 0.2);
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

.page-content {
	padding: 24rpx 30rpx 0;
	box-sizing: border-box;
}

.profile-hero {
	position: relative;
	overflow: hidden;
	height: 248rpx;
	border-radius: 20rpx;
	padding: 0 42rpx;
	display: flex;
	align-items: center;
	background: linear-gradient(125deg, #2458f5 0%, #176bf8 50%, #08b9d5 100%);
	box-shadow: 0 18rpx 36rpx rgba(21, 93, 252, 0.18);
	box-sizing: border-box;
}

.hero-circle {
	position: absolute;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.09);
	pointer-events: none;
}

.hero-circle-one {
	width: 300rpx;
	height: 300rpx;
	right: -70rpx;
	top: -150rpx;
}

.hero-circle-two {
	width: 260rpx;
	height: 260rpx;
	right: 40rpx;
	bottom: -170rpx;
}

.avatar-box {
	position: relative;
	width: 136rpx;
	height: 136rpx;
	border-radius: 34rpx;
	border: 2rpx solid rgba(255, 255, 255, 0.55);
	background: rgba(255, 255, 255, 0.16);
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	z-index: 1;
}

.avatar-image,
.avatar-default {
	width: 100%;
	height: 100%;
	border-radius: 32rpx;
}

.avatar-image {
	display: block;
}

.avatar-default {
	display: flex;
	align-items: center;
	justify-content: center;
}

.camera-badge {
	position: absolute;
	right: -14rpx;
	bottom: -14rpx;
	width: 50rpx;
	height: 50rpx;
	border-radius: 50%;
	background: #155dfc;
	border: 4rpx solid #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
}

.hero-info {
	position: relative;
	z-index: 1;
	min-width: 0;
	margin-left: 34rpx;
	display: flex;
	flex-direction: column;
}

.hero-name {
	font-size: 44rpx;
	line-height: 58rpx;
	font-weight: 700;
	color: #ffffff;
	word-break: break-all;
}

.hero-desc {
	margin-top: 8rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.76);
}

.edit-tip {
	padding: 26rpx 12rpx 24rpx;
	text-align: center;
	font-size: 22rpx;
	line-height: 34rpx;
	color: #9aa1ad;
}

.info-card {
	overflow: hidden;
	background: #ffffff;
	border: 1rpx solid #edf0f4;
	border-radius: 20rpx;
	box-shadow: 0 8rpx 28rpx rgba(31, 45, 61, 0.035);
	padding-bottom: 40rpx;
}

.card-header {
	padding: 32rpx 32rpx 26rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.card-title {
	font-size: 32rpx;
	font-weight: 700;
	color: #20252e;
}

.card-caption {
	font-size: 21rpx;
	color: #a0a6b1;
}

.info-row {
	min-height: 140rpx;
	padding: 0 32rpx;
	/* border-top: 1rpx solid #f0f2f5; */
	display: flex;
	align-items: center;
	box-sizing: border-box;
}

.row-icon {
	width: 76rpx;
	height: 76rpx;
	border-radius: 22rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	margin-right: 24rpx;
}

.icon-blue {
	background: #eef4ff;
}

.icon-cyan {
	background: #edf7ff;
}

.row-body {
	flex: 1;
	min-width: 0;
}

.row-label {
	display: block;
	margin-bottom: 12rpx;
	font-size: 24rpx;
	line-height: 30rpx;
	color: #9299a5;
}

.row-value {
	display: block;
	min-height: 44rpx;
	font-size: 30rpx;
	line-height: 44rpx;
	font-weight: 500;
	color: #20252e;
	word-break: break-all;
}

.row-select,
.row-input {
	width: 100%;
	height: 70rpx;
	padding: 0 24rpx;
	border: 2rpx solid #dfe5ee;
	border-radius: 10rpx;
	background: #f8f9fb;
	box-sizing: border-box;
	font-size: 25rpx;
	line-height: 1;
	color: #161b24;
}

.input-placeholder {
	color: #b4bac4;
	font-size: 28rpx;
}

.row-select {
	display: flex;
	align-items: center;
	line-height: normal;
}

.row-select-text {
	flex: 1;
	min-width: 0;
	margin-right: 16rpx;
	font-size: inherit;
	color: inherit;
}

.medical-entry {
	padding: 28rpx 32rpx;
	border-top: 1rpx solid #f0f2f5;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.medical-entry-main {
	display: flex;
	align-items: center;
	font-size: 28rpx;
	font-weight: 500;
	color: #303640;
}

.medical-entry-main text {
	margin-left: 16rpx;
}

.edit-actions {
	margin-top: 34rpx;
	display: flex;
	align-items: center;
}

.action-button {
	flex: 1;
	height: 70rpx;
	line-height: 70rpx;
	margin: 0;
	border-radius: 10rpx;
	font-size: 25rpx;
	font-weight: 600;
	text-align: center;
	border: 0;
	box-sizing: border-box;
}

.action-button::after {
	border: 0;
}

.cancel-button {
	margin-right: 24rpx;
	background: #ffffff;
	color: #3c424c;
	border: 1rpx solid #e2e6ec;
}

.save-button {
	background: #155dfc;
	color: #ffffff;
	box-shadow: 0 12rpx 24rpx rgba(21, 93, 252, 0.18);
}

.action-button[disabled] {
	opacity: 0.6;
}

.logout-entry {
	text-align: center;
	font-size: 26rpx;
	height: 70rpx;
	margin-top: 30rpx;
	line-height: 70rpx;
	background-color: #fff;
	border-radius: 20rpx;
	border: 0.5px solid #edf0f4;
	border-radius: 10px;
	box-shadow: 0 4px 14px rgb(31 45 61 / 4%);
}
</style>
