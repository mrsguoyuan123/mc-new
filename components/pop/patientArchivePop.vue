<template>
	<u-popup :show="visible" mode="right" :round="0" :zIndex="10100" :safeAreaInsetBottom="false"
		:closeOnClickOverlay="true" @close="close">
		<view class="archive-popup">
			<view class="archive-header">
				<view class="title-wrap">
					<view class="title-icon"><u-icon name="file-text" color="#2563ff" size="21"></u-icon></view>
					<text class="header-title">患者基本信息（临床权威一致）</text>
				</view>
				<view class="close-btn" @click="close"><u-icon name="close" color="#667085" size="23"></u-icon></view>
			</view>
			<scroll-view scroll-y class="archive-scroll">
				<view v-if="profileLoading" class="loading-row">
					<u-loading-icon mode="circle" color="#2563ff" size="22"></u-loading-icon>
					<text class="loading-text">患者档案加载中...</text>
				</view>
				<!-- {{ role }} -->
				<view class="service-task-page" v-show="role == 'CAREGIVER'">
					<!-- 顶部提示框 -->
					<view class="tip-box">
						<view class="tip-title">
							<u-icon name="warning" color="#d48806" size="18"></u-icon>
							<text>上门服务快速提示</text>
						</view>
						<view class="tip-row">
							<text class="label">复查时间：</text>
							<text class="val">{{ booking.serviceDate }} {{ formatPeriod(booking.period) }}</text>
						</view>
						<view class="tip-row">
							<text class="label">注意事项：</text>
							<text class="val">{{ booking.remark || '暂无' }}</text>
						</view>
					</view>
					<!-- 服务记录 -->
					<view class="record-wrap" v-show="serviceList.length > 0">
						<view class="record-head">
							<view class="head-left">
								<u-icon name="checkmark-circle" color="#07C160" size="20"></u-icon>
								<text class="head-title">历史服务记录</text>
							</view>
							<u-tag :text="completedCount + ' 次已完成'" type="success" plain size="mini"></u-tag>

						</view>
						<view class="head-sub">按服务时间倒序展示，包含服务类型、打卡留痕、照片数量与服务反馈。</view>


						<view class="record-item" v-for="item in serviceList" :key="item.id">
							<view class="item-header">
								<u-tag :text="item.serviceTypeText" :type="item.tagType" plain size="mini"></u-tag>
								<u-tag :text="item.statusText" :type="item.statusTagType" plain size="mini"></u-tag>

								<text class="item-time">{{ item.serviceDate }}</text>
							</view>

							<view class="time-line">
								<u-icon name="clock" color="#409EFF" size="16"></u-icon>
								<text class="time-text">
									{{ item.timeRange || '未设置时段' }} · {{ item.caregiverName || '未指定陪诊师' }}
								</text>
							</view>

							<view class="item-desc">{{ item.content || '无备注' }}</view>

							<view class="info-row">
								<view class="info-cell">
									<view class="flex-start">
										<u-icon name="map" size="14" color="#9ca3af"></u-icon>
										<text>服务地点</text>
									</view>
									<view class="cell-val">{{ item.address || '未填写' }}</view>
								</view>
								<view class="info-cell">
									<view class="flex-start">
										<u-icon name="camera" size="14" color="#9ca3af"></u-icon>
										<text>现场留痕</text>
									</view>

									<view class="cell-val">
										{{ item.photoCount > 0 ? `${item.photoCount} 张照片 · 已归档` : '无照片' }}
									</view>
								</view>
							</view>

							<view class="block-title">打卡记录</view>
							<view class="block-text">
								开始：{{ item.checkInAt || '--' }} · 结束：{{ item.checkOutAt || '--' }}
							</view>

							<view class="block-green">
								<view class="block-title">恢复情况</view>
								<view class="block-text">{{ item.recovery || '无记录' }}</view>
							</view>
							<view class="block-blue">
								<view class="block-title">服务反馈</view>
								<view class="block-text">{{ item.feedback || '无反馈' }}</view>
							</view>
						</view>

					</view>
					<!-- 患者卡片 -->
					<view class="patient-card">
						<view class="card-header">
							<view class="avatar">
								<u-icon name="account" color="#165cf5" size="32"></u-icon>
							</view>
							<view class="info">
								<view class="name-line">
									<text class="name">{{ patient.name }}</text>
									<text class="sub">男 · {{ patient.age }}岁</text>
								</view>
								<view class="tag">
									<u-icon name="clock" color="#165cf5" size="14"></u-icon>
									<text>今日服务任务</text>
								</view>
							</view>
						</view>

						<view class="cell">
							<u-icon name="phone" color="#666" size="18"></u-icon>
							<view class="cell-content">
								<view class="cell-label">联系电话</view>
								<view class="cell-value">{{ patient.phone }}</view>
							</view>
						</view>

						<view class="cell">
							<u-icon name="map" color="#666" size="18"></u-icon>
							<view class="cell-content">
								<view class="cell-label">就诊医院 / 科室</view>
								<view class="cell-value">{{ formatEmpty(profilePatient.hospitalName, '暂无') }} · {{
									formatEmpty(profilePatient.departmentName, '暂无') }}</view>

							</view>
						</view>
						<!-- <view class="nav-btn" @click="goNav">
							<text class="custom-icon custom-icon-navigation icon-bold mr-10"
								style="font-size:28rpx;color:#2563ff;"></text>
							<text>导航</text>
						</view> -->
						<u-button type="primary" class="nav-btn" @click="goNav">
							<text class="custom-icon custom-icon-navigation icon-bold mr-10"
								style="font-size:28rpx;color:#2563ff;"></text> 导航到院
						</u-button>
					</view>
				</view>

				<view class="hero-card">
					<view class="hero-avatar">
						<image v-if="showAvatar" :src="avatar" mode="aspectFill" class="avatar-image"
							@error="handleAvatarError"></image>
						<u-icon v-else name="account-fill" color="#2563ff" size="38"></u-icon>
					</view>
					<view class="hero-info">
						<view class="hero-name-row">
							<text class="hero-name">{{ formatEmpty(name, '暂无') }}</text>
							<text class="hero-gender-age">{{ formatEmpty(genderAgeText, '暂无') }}</text>
						</view>
						<view class="hero-sub-row">
							<text>住院号：{{ formatEmpty(inpatientNo, '暂无') }}</text>
							<text class="source-tag">数据来源一致</text>
						</view>
					</view>
				</view>
				<view class="archive-card">
					<view class="card-title">患者身份档案</view>
					<view class="identity-grid">
						<view class="identity-field"><text class="field-label">患者姓名</text><text class="field-value">{{
							formatEmpty(name, '暂无') }}</text></view>
						<view class="identity-field"><text class="field-label">性别</text><text class="field-value">{{
							formatEmpty(genderText, '暂无') }}</text></view>
						<view class="identity-field"><text class="field-label">年龄/出生日期</text><text
								class="field-value">{{ formatEmpty(ageBirthText, '暂无') }}</text></view>
						<view class="identity-field"><text class="field-label">联系方式</text><text class="field-value">{{
							formatEmpty(phoneText, '暂无') }}</text></view>
						<view class="identity-field"><text class="field-label">住院号</text><text
								class="field-value strong">{{ formatEmpty(inpatientNo, '暂无') }}</text></view>
						<view class="identity-field"><text class="field-label">就诊医院</text><text class="field-value">{{
							formatEmpty(hospital, '暂无') }}</text></view>
						<view class="identity-field"><text class="field-label">复查时间</text><text class="field-value">{{
							formatEmpty(recheckTime, '暂无') }}</text></view>
					</view>
					<view class="notice-wrap">
						<view class="notice-title">注意事项（陪诊 / 上门服务前必读）</view>
						<view class="notice-content">
							行动时注意防跌倒；如出现持续腹痛、发热或伤口渗液，请立即联系健康管理团队。
						</view>
					</view>
				</view>
				<view class="archive-card">
					<view class="card-title">诊断与手术明细</view>
					<view class="detail-row"><text class="field-label">主要诊断</text><text class="detail-value">{{
						formatEmpty(diagnosis, '暂无') }}</text></view>
					<view class="detail-row"><text class="field-label">手术类型</text><text class="detail-value">{{
						formatEmpty(surgeryType, '暂无') }}</text></view>
					<view class="detail-row"><text class="field-label">手术时间</text><text class="detail-value">{{
						formatEmpty(surgeryTime, '暂无') }}</text></view>
					<view class="detail-row"><text class="field-label">主刀/主管医生</text><text class="detail-value">{{
						formatEmpty(doctorText, '暂无') }}</text></view>
				</view>
				<view class="archive-card discharge-card">
					<view class="section-head">
						<view class="section-title-wrap">
							<u-icon name="checkmark-circle" color="#18a566" size="23"></u-icon>
							<text class="section-title">出院小结</text>
						</view>
						<text class="section-status" :class="dischargeFileUrl ? 'green' : 'muted'">{{ dischargeFileUrl ?
							'扫描件已结构化归档' : '暂未归档扫描件' }}</text>
					</view>
					<view class="discharge-summary-grid">
						<view class="summary-item summary-blue">
							<view class="summary-label-row"><text class="summary-label">出院情况</text><text
									class="summary-source">出院小结</text></view>
							<text class="summary-value blue">{{ formatEmpty(dischargeStatus, '暂无') }}</text>
						</view>
						<view class="summary-item summary-gray">
							<view class="summary-label-row"><text class="summary-label">出院时间</text><text
									class="summary-source">出院小结</text></view>
							<text class="summary-value">{{ formatEmpty(dischargeDate, '暂无') }}</text>
						</view>
					</view>
					<view v-if="dischargeFileUrl" class="discharge-file-box" @click="previewDischargeFile">
						<text class="file-kicker">出院小结扫描件</text>
						<view class="file-main-row">
							<text class="file-name">{{ formatEmpty(dischargeFileName, '暂无') }}</text>
							<text class="uploaded-badge">已上传</text>
						</view>
						<text class="file-desc">出院诊断、出院时间与出院情况由扫描件识别后回填，可在医生或客服复核后使用。</text>
					</view>
					<view v-else class="discharge-empty">
						<u-icon name="file-text" color="#98a2b3" size="22"></u-icon>
						<text class="discharge-empty-text">暂无出院小结扫描件</text>
					</view>
				</view>
				<view class="archive-card diet-card">
					<view class="section-head">
						<view class="section-title-wrap">
							<u-icon name="photo-fill" color="#f97316" size="23"></u-icon>
							<text class="section-title">饮食照片记录</text>
						</view>
						<text class="section-status orange">客服 / 驻点可上传</text>
					</view>
					<view class="diet-upload-btn" @click="chooseDietPhotos">
						<u-icon name="camera-fill" color="#ea580c" size="22"></u-icon>
						<text class="diet-upload-text">{{ dietUploading ? '照片上传中...' : '拍照 / 上传饮食照片' }}</text>
					</view>
					<text class="diet-tip">支持相册选择或直接拍照，最多保留最近 8 张</text>
					<view v-if="dietPhotos.length" class="diet-photo-scroll">
						<view class="diet-photo-wrap">
							<view v-for="(photo, photoIndex) in dietPhotos" :key="photo.id" class="diet-photo-item"
								@click="previewDietPhoto(photoIndex)">
								<view class="img-box">
									<image :src="photo.url" mode="aspectFill" class="diet-photo-image"></image>
								</view>
							</view>
						</view>
					</view>



					<view v-else-if="dietLoading" class="diet-empty">
						<u-loading-icon mode="circle" color="#f97316" size="22"></u-loading-icon>
						<text class="diet-empty-text">饮食照片加载中...</text>
					</view>
					<view v-else class="diet-empty">
						<u-icon name="photo-fill" color="#f97316" size="25"></u-icon>
						<text class="diet-empty-text">暂无饮食照片</text>
					</view>
				</view>
				<view class="archive-card history-card">
					<view class="history-block"><text class="field-label">既往病史</text><text class="detail-value">{{
						formatEmpty(medicalHistoryText, '暂无') }}</text></view>
					<view class="detail-row"><text class="field-label">既往手术史</text><text class="detail-value">{{
						formatEmpty(surgeryHistoryText, '暂无') }}</text></view>
				</view>
			</scroll-view>
			<view class="archive-footer"><u-button type="primary" shape="circle" text="关闭" @click="close"></u-button>
			</view>
		</view>
	</u-popup>
</template>
<script>
import {
	getPatientsByIdProfileApi,
	getPatientsByIdAttachmentsApi,
	postPatientsByIdAttachmentsApi,
	postFilesUploadApi,
	buildFileAccessUrl,
	getEscortOrdersByIdApi,
	getAmapGeocode,
	getEscortServiceHistory
} from '@/api/frontApikit.js'
import { formatEmpty } from '@/common/format.js'

export default {
	name: 'PatientArchivePop',
	props: {
		visible: { type: Boolean, default: false },
		patientId: { type: [String, Number], default: '' },
		fallbackPatient: { type: Object, default: () => ({}) },
		orderId: { type: [String, Number], default: '' },
	},
	data() {
		return {
			serviceTypeMap: {
				HOSPITAL_ESCORT: { label: '院内陪诊', tagType: 'primary' },
				FOLLOW_UP_ESCORT: { label: '复诊陪诊', tagType: 'success' },
				EXAM_ESCORT: { label: '检查陪同', tagType: 'info' },
				MEDICATION_PICKUP: { label: '取药陪同', tagType: 'info' },
				HOME_ASSIST: { label: '上门协助健康管理', tagType: 'warning' }
			},
			statusMap: {
				WAIT_ACCEPT: { label: '待接单', tagType: 'warning' },
				CONFIRMED: { label: '已确认', tagType: 'primary' },
				IN_SERVICE: { label: '服务中', tagType: 'primary' },
				COMPLETED: { label: '已完成', tagType: 'success' },
				CANCELLED: { label: '已取消', tagType: 'error' }
			},

			formatEmpty,
			profileLoading: false,
			profileData: {},
			avatarError: false,
			requestSequence: 0,
			dietPhotos: [],
			dietLoading: false,
			dietUploading: false,
			dietRequestSequence: 0,
			dietUploadToken: 0,
			booking: {},
			patient: {},
			role: '',
			address: '',
			serviceList: [],
			completedCount: 0,
			serviceTotal: 0,


		}
	},
	computed: {

		profilePatient() {
			return this.profileData.patient || this.profileData.patientInfo || {}
		},
		medicalRecord() {
			return this.profileData.medicalRecord || {}
		},
		serviceRelations() {
			return this.profileData.serviceRelations || {}
		},
		sources() {
			return [this.profilePatient, this.profileData, this.medicalRecord, this.fallbackPatient || {}]
		},
		medicalSources() {
			return [this.medicalRecord, this.profilePatient, this.profileData, this.fallbackPatient || {}]
		},
		archivePatientId() {
			return this.patientId || (this.fallbackPatient &&
				(this.fallbackPatient.id || this.fallbackPatient.patientId)) || ''
		},
		archiveOrderId() {
			return this.orderId || (this.fallbackPatient && this.fallbackPatient.id) || ''
		},
		name() {
			return this.firstText(['name', 'patientName', 'nickname'])
		},
		avatar() {
			const avatar = this.toText(this.profilePatient.avatar).trim()
			if (!avatar || avatar === '无') return ''
			if (/^(https?:|data:image|wxfile:|cloud:)/i.test(avatar)) return avatar
			return buildFileAccessUrl(avatar)
		},
		showAvatar() {
			if (!this.avatar) return false
			return !this.avatarError
		},
		genderText() {
			return this.normalizeGender(this.firstValue(['gender', 'sex', 'genderText']))
		},
		ageText() {
			const value = this.firstText(['age', 'patientAge'])
			if (!value) return ''
			return /岁$/.test(value) ? value : value + '岁'
		},
		birthDateText() {
			return this.firstText(['birthDate', 'birthday', 'dateOfBirth'], this.medicalSources)
		},
		genderAgeText() {
			return [this.genderText, this.ageText].filter(item => !!item).join(' · ')
		},
		ageBirthText() {
			return [this.ageText, this.birthDateText].filter(item => !!item).join(' / ')
		},
		phoneText() {
			return this.maskPhone(this.firstText(['phone', 'mobile', 'contactPhone', 'telephone']))
		},
		inpatientNo() {
			return this.firstText(['inpatientNo', 'hospitalNo', 'admissionNo', 'patientNo'])
		},
		hospital() {
			return this.firstText(['hospitalName', 'hospital', 'medicalInstitution'])
		},
		recheckTime() {
			const patient = this.profilePatient || {}
			let value = this.toText(patient.recheckTime).trim()
			if (!value) value = this.toText(patient.followupTime)
			if (!value) {
				value = this.firstText(['recheckTime', 'followupTime'], [
					this.profileData,
					this.medicalRecord,
					this.fallbackPatient || {}
				]).trim()
			}
			return /^(无|暂无|未设置|无复查安排)$/.test(value) ? '' : value
		},
		dischargeStatus() {
			return this.firstText([
				'dischargeCondition', 'dischargeStatus', 'dischargeSituation',
				'dischargeOutcome', 'outHospitalCondition', 'leaveHospitalCondition'
			], this.medicalSources)
		},
		dischargeDate() {
			return this.firstText([
				'dischargeDate', 'dischargeTime', 'dischargedAt',
				'outHospitalDate', 'leaveHospitalDate'
			], this.medicalSources)
		},
		dischargeFileUrl() {
			const file = this.firstValue([
				'dischargeSummaryFile', 'dischargeSummaryUrl', 'dischargeFileUrl',
				'dischargeScanUrl', 'dischargeReportUrl', 'dischargeAttachment'
			], this.medicalSources)
			return this.resolveFileUrl(file)
		},
		dischargeFileName() {
			const file = this.firstValue([
				'dischargeSummaryFile', 'dischargeSummaryUrl', 'dischargeFileUrl',
				'dischargeScanUrl', 'dischargeReportUrl', 'dischargeAttachment'
			], this.medicalSources)
			if (file && typeof file === 'object') {
				const objectName = this.toText(file.fileName || file.name || file.originalName)
				if (objectName) return objectName
			}
			const url = this.dischargeFileUrl
			if (!url) return ''
			const cleanUrl = url.split('?')[0].split('#')[0]
			const name = cleanUrl.substring(cleanUrl.lastIndexOf('/') + 1)
			if (!name) return '出院小结扫描件'
			try {
				return decodeURIComponent(name)
			} catch (error) {
				return name
			}
		},
		diagnosis() {
			const sources = [this.profilePatient, this.medicalRecord, this.profileData, this.fallbackPatient || {}]
			return this.firstText([
				'mainDiagnosis', 'diagnosis', 'diagnosisName', 'admissionDiagnosis',
				'dischargeDiagnosis', 'disease', 'diseaseIntro'
			], sources)
		},
		surgeryType() {
			return this.firstText(['surgeryType', 'surgeryName', 'operationType', 'operationName'])
		},
		surgeryTime() {
			return this.firstText(['surgeryDate', 'surgeryTime', 'operationTime'])
		},
		doctorText() {
			const doctors = []
			const relations = this.serviceRelations
			if (Array.isArray(relations)) {
				relations.forEach(item => this.addDoctor(doctors, item, ''))
			} else {
				this.addDoctor(doctors, relations.doctor, '责任医生')
				this.addDoctor(doctors, relations.attendingDoctor, '主诊医师')
				this.addDoctor(doctors, relations.surgeon, '主刀医生')
				this.addDoctor(doctors, relations.doctorRelations, '')
				this.addDoctor(doctors, relations.attendingDoctors, '主诊医师')
			}
			const directSources = [this.profilePatient, this.profileData, this.fallbackPatient || {}]
			const directFields = [
				['doctorName', '责任医生'],
				['attendingDoctorName', '主诊医师'],
				['surgeon', '主刀医生']
			]
			directFields.forEach(entry => {
				const value = this.firstText([entry[0]], directSources)
				if (value && !/^\d+$/.test(value)) this.pushDoctor(doctors, value, entry[1])
			})
			return doctors.join('；')
		},
		medicalHistoryText() {
			const detail = this.firstText([
				'medicalHistory', 'pastMedicalHistory', 'previousHistory', 'historyDetail'
			], this.medicalSources)
			if (detail) return detail
			const fields = [
				['hypertension', '高血压'],
				['heartDisease', '心脏病'],
				['diabetes', '糖尿病'],
				['cerebrovascular', '脑血管病'],
				['respiratory', '呼吸系统疾病'],
				['kidneyDisease', '肾脏疾病'],
				['liverDisease', '肝脏疾病'],
				['infectiousHistory', '传染病史'],
				['viralHepatitis', '病毒性肝炎'],
				['allergyHistory', '过敏史'],
				['smokingDrinking', '烟酒史']
			]
			const parts = []
			fields.forEach(field => {
				const value = this.firstValue([field[0]], this.medicalSources)
				const text = this.historyValueText(value)
				if (text) parts.push(field[1] + '：' + text)
			})
			return parts.join('；')
		},
		surgeryHistoryText() {
			const detail = this.firstText([
				'surgeryHistoryDetail', 'surgeryHistoryText', 'previousSurgeryHistory',
				'pastSurgeryHistory', 'operationHistoryDetail', 'medicalHistory'
			], this.medicalSources)
			if (detail) return detail
			const flag = this.firstValue(['surgeryHistory'], this.medicalSources)
			return this.historyValueText(flag)
		}
	},
	watch: {
		visible(show) {
			if (show) {
				this.loadProfile()

				this.getEscortServiceHistory()
				if (this.role == 'CAREGIVER') {
					this.getOrderDetail()
				}
			}
		},
		patientId() {
			if (this.visible) {
				this.loadProfile()
			}
		},
		orderId() {
			if (this.visible) {

				this.getEscortServiceHistory()
				if (this.role == 'CAREGIVER') {
					this.getOrderDetail()
				}
			}
		}
	},

	mounted() {
		this.role = this.getUserRole()

		if (this.visible) {
			this.loadProfile()
			this.getEscortServiceHistory()
			if (this.role == 'CAREGIVER') {
				this.getOrderDetail()
			}
		}
	},
	methods: {
		fmtIsoTime(str) {
			if (!this.hasValue(str)) return '--'
			const d = new Date(str)
			if (isNaN(d.getTime())) return str
			const h = String(d.getHours()).padStart(2, '0')
			const m = String(d.getMinutes()).padStart(2, '0')
			return `${h}:${m}`
		},
		formatServiceRow(row) {
			const stInfo = this.serviceTypeMap[row.serviceType] || { label: row.serviceType, tagType: 'info' }
			const stStatus = this.statusMap[row.status] || { label: '未知', tagType: 'info' }
			return {
				...row,
				serviceTypeText: stInfo.label,
				tagType: stInfo.tagType,
				statusText: stStatus.label,
				statusTagType: stStatus.tagType,
				checkInAt: this.fmtIsoTime(row.checkInAt),
				checkOutAt: this.fmtIsoTime(row.checkOutAt),
				// 模板直接使用，不做转义
				serviceDate: row.serviceDate || '',
				timeRange: row.timeRange || '',
				content: row.content || '',
				photoCount: Number(row.photoCount || 0),
				caregiverName: row.caregiverName || '',
				address: row.address || '',
				recovery: row.recovery || '',
				feedback: row.feedback || ''
			}
		},

		readCurrentUser() {
			try {
				const raw = uni.getStorageSync('userInfo')
				if (!raw) return {}
				return typeof raw === 'string' ? JSON.parse(raw) : raw
			} catch (error) {
				return {}
			}
		},
		// 获取角色
		getUserRole() {
			const user = this.readCurrentUser()
			// 按你登录存储结构，优先 user.role，没有再取 user.userInfo?.role，按需改
			return user.role || (user.userInfo && user.userInfo.role) || ''
		},

		formatPeriod(period) {
			const map = {
				MORNING: '上午',
				AFTERNOON: '下午',
				FULLDAY: '全天'
			}
			return map[String(period || '').toUpperCase()] || period || ''
		},
		async getEscortServiceHistory() {
			const archivePatientId = this.archivePatientId
			if (!archivePatientId) {
				console.warn('archivePatientId 为空，跳过服务历史请求')
				this.serviceList = []
				this.completedCount = 0
				this.serviceTotal = 0
				return
			}
			try {
				const res = await getEscortServiceHistory({
					patientId: archivePatientId,
					page: 1,
					pageSize: 20
				})
				const rawList = res.list || []
				this.serviceList = rawList.map(item => this.formatServiceRow(item))
				this.completedCount = res.completedCount || 0
				this.serviceTotal = res.total || 0
				console.log('服务列表：', this.serviceList)
			} catch (error) {
				console.error('getEscortServiceHistory 异常：', error)
				this.serviceList = []
				this.completedCount = 0
				this.serviceTotal = 0
			}
		},


		async getOrderDetail() {
			const orderId = this.archiveOrderId
			// console.log('进入 getOrderDetail，archiveOrderId：', orderId)
			if (!orderId) {
				this.booking = {}
				return
			}
			try {
				// 订单接口传 预约单号 orderId，不再传患者ID
				const res = await getEscortOrdersByIdApi({
					id: orderId
				})
				this.booking = res.booking || {}
				this.patient = res.patient || {}
				this.address = res.serviceAddress || ''
				// console.log('getOrderDetail 成功：', this.booking)
			} catch (error) {
				console.error('getOrderDetail 异常：', error)
				this.booking = {}
			}
		},



		hasValue(value) {
			if (value === null || value === undefined) return false
			if (typeof value === 'string') return value.trim() !== ''
			if (Array.isArray(value)) return value.length > 0
			return true
		},
		toText(value) {
			if (!this.hasValue(value)) return ''
			if (Array.isArray(value)) {
				return value.map(item => this.toText(item)).filter(item => !!item).join('、')
			}
			if (typeof value === 'object') {
				const keys = ['name', 'text', 'value', 'label', 'detail', 'content', 'doctorName',
					'diagnosisName', 'surgeryName', 'hospitalName']
				for (let index = 0; index < keys.length; index++) {
					if (this.hasValue(value[keys[index]])) return this.toText(value[keys[index]])
				}
				return ''
			}
			return String(value)
		},
		firstValue(fields, sources) {
			const list = sources || this.sources
			for (let fieldIndex = 0; fieldIndex < fields.length; fieldIndex++) {
				const field = fields[fieldIndex]
				for (let sourceIndex = 0; sourceIndex < list.length; sourceIndex++) {
					const source = list[sourceIndex]
					if (source && this.hasValue(source[field])) return source[field]
				}
			}
			return ''
		},
		firstText(fields, sources) {
			return this.toText(this.firstValue(fields, sources))
		},
		normalizeGender(value) {
			const gender = this.toText(value)
			if (gender === 'MALE' || gender === '1' || gender === '男') return '男'
			if (gender === 'FEMALE' || gender === '2' || gender === '女') return '女'
			return gender
		},
		maskPhone(phone) {
			if (!phone) return ''
			if (/^1\d{10}$/.test(phone)) return phone.slice(0, 3) + '****' + phone.slice(7)
			return phone
		},
		historyValueText(value) {
			if (!this.hasValue(value)) return ''
			if (value === 0 || value === '0' || value === false || value === '无') return '无'
			if (value === 1 || value === '1' || value === true || value === '有') return '有'
			return this.toText(value)
		},
		addDoctor(doctors, relation, defaultLabel) {
			if (!relation) return
			if (Array.isArray(relation)) {
				relation.forEach(item => this.addDoctor(doctors, item, defaultLabel))
				return
			}
			if (typeof relation !== 'object') return
			const doctor = relation.doctor || relation.doctorInfo || relation.user || relation
			const name = this.toText(doctor.name || doctor.doctorName || doctor.realName ||
				doctor.staffName || relation.doctorName || relation.attendingDoctorName ||
				relation.surgeonName)
			const role = relation.roleName || relation.role || relation.relationType || relation.type
			let label = defaultLabel
			if (/ATTEND|主管|主诊/.test(String(role))) label = '主诊医师'
			if (/SURGEON|主刀/.test(String(role))) label = '主刀医生'
			if (/DOCTOR|医生|医师/.test(String(role)) && !label) label = '责任医生'
			this.pushDoctor(doctors, name, label)
		},
		pushDoctor(doctors, name, label) {
			const doctorName = this.toText(name)
			if (!doctorName || /Id$/i.test(doctorName) || /^\d+$/.test(doctorName)) return
			const text = label ? label + '：' + doctorName : doctorName
			const exists = doctors.some(item => item.indexOf(doctorName) !== -1)
			if (!exists) doctors.push(text)
		},
		handleAvatarError() {
			this.avatarError = true
		},
		resetDietState() {
			this.dietRequestSequence += 1
			this.dietUploadToken += 1
			this.dietPhotos = []
			this.dietLoading = false
			this.dietUploading = false
		},
		extractUploadedFileRef(result) {
			if (!result) return ''
			if (typeof result === 'string') {
				const text = result.trim()
				if (/^[\[{]/.test(text)) {
					try {
						return this.extractUploadedFileRef(JSON.parse(text))
					} catch (error) {
						return ''
					}
				}
				return text
			}
			if (Array.isArray(result)) {
				for (let index = 0; index < result.length; index++) {
					const url = this.extractUploadedFileRef(result[index])
					if (url) return url
				}
				return ''
			}
			if (typeof result !== 'object') return ''
			const keys = [
				'url', 'fileUrl', 'imageUrl', 'accessUrl', 'downloadUrl',
				'previewUrl', 'fullUrl', 'filePath', 'path', 'src'
			]
			for (let index = 0; index < keys.length; index++) {
				const value = result[keys[index]]
				if (typeof value === 'string' && value.trim()) return value.trim()
				if (value && typeof value === 'object') {
					const nestedUrl = this.extractUploadedFileRef(value)
					if (nestedUrl) return nestedUrl
				}
			}
			if (result.dir && result.filename) {
				return String(result.dir).replace(/\/$/, '') + '/' + result.filename
			}
			const nestedKeys = ['data', 'file', 'image', 'attachment', 'result', 'record']
			for (let index = 0; index < nestedKeys.length; index++) {
				const nested = result[nestedKeys[index]]
				if (nested && nested !== result) {
					const nestedUrl = this.extractUploadedFileRef(nested)
					if (nestedUrl) return nestedUrl
				}
			}
			return ''
		},
		extractAttachmentUrl(result) {
			const raw = this.extractUploadedFileRef(result)
			if (!raw || /^(wxfile|blob|data|cloud):/i.test(raw)) return ''
			if (/^https?:\/\//i.test(raw)) return raw
			if (/^files\//i.test(raw)) return '/' + raw
			const filesIndex = raw.indexOf('/files/')
			if (filesIndex >= 0) return raw.substring(filesIndex)
			return ''
		},
		resolveFileUrl(file) {
			let url = this.extractUploadedFileRef(file)
			if (!url || url === '无' || url === '暂无') return ''
			if (/^(https?:|data:image|wxfile:|blob:|cloud:)/i.test(url)) return url
			if (/^files\//i.test(url)) url = '/' + url
			return buildFileAccessUrl(url)
		},
		extractAttachmentList(result) {
			if (Array.isArray(result)) return result
			if (!result || typeof result !== 'object') return []
			const keys = ['list', 'records', 'items', 'rows']
			for (let index = 0; index < keys.length; index++) {
				if (Array.isArray(result[keys[index]])) return result[keys[index]]
			}
			if (result.data && result.data !== result) return this.extractAttachmentList(result.data)
			return []
		},
		attachmentTimestamp(item) {
			const value = item && (item.createTime || item.uploadTime || item.createdAt || item.updateTime)
			if (!value) return 0
			const date = new Date(String(value).replace(/-/g, '/'))
			const time = date.getTime()
			return Number.isNaN(time) ? 0 : time
		},
		async loadDietPhotos() {
			const patientId = this.archivePatientId
			const sequence = ++this.dietRequestSequence
			if (!patientId || !this.visible) {
				this.dietPhotos = []
				this.dietLoading = false
				return
			}
			this.dietLoading = true
			try {
				const result = await getPatientsByIdAttachmentsApi({
					id: patientId,
					category: '饮食记录',
					page: 1,
					pageSize: 20
				})
				if (sequence !== this.dietRequestSequence || !this.visible ||
					patientId !== this.archivePatientId) return
				const list = this.extractAttachmentList(result)
				const photos = []
				list.forEach(item => {
					const category = item && typeof item === 'object' ? this.toText(item.category) : ''
					if (category && !/饮食|餐食|diet|meal|food/i.test(category)) return
					const url = this.resolveFileUrl(item)
					if (!url) return
					photos.push({
						id: item && typeof item === 'object' ?
							(item.id || item.attachmentId || item.fileId || '') : '',
						url,
						timestamp: this.attachmentTimestamp(item)
					})
				})
				photos.sort((first, second) => second.timestamp - first.timestamp)
				this.dietPhotos = photos.slice(0, 8)
			} catch (error) {
				if (sequence !== this.dietRequestSequence) return
				console.warn('[patientArchivePop] 饮食照片加载失败', error)
			} finally {
				if (sequence === this.dietRequestSequence) this.dietLoading = false
			}
		},
		chooseDietPhotos() {
			if (this.dietUploading) return
			if (!this.archivePatientId) {
				uni.showToast({ title: '未获取到患者信息', icon: 'none' })
				return
			}
			const remaining = 8 - this.dietPhotos.length
			if (remaining <= 0) {
				uni.showToast({ title: '最多保留最近8张饮食照片', icon: 'none' })
				return
			}
			uni.chooseImage({
				count: remaining,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: result => {
					const filePaths = result.tempFilePaths || []
					if (!filePaths.length) return
					this.uploadDietPhotos(filePaths, this.archivePatientId, result.tempFiles || [])
				},
				fail: error => {
					if (error && /cancel/i.test(String(error.errMsg || ''))) return
					uni.showToast({ title: '选择照片失败，请检查相册或相机权限', icon: 'none' })
				}
			})
		},
		buildDietFileName(filePath, uploadResult, index) {
			let candidate = ''
			if (uploadResult && typeof uploadResult === 'object' && !Array.isArray(uploadResult)) {
				candidate = uploadResult.fileName || uploadResult.filename ||
					uploadResult.originalName || uploadResult.name || ''
			}
			if (!candidate) candidate = this.extractUploadedFileRef(uploadResult) || filePath
			const cleanPath = String(candidate).split('?')[0].split('#')[0]
			const pathParts = cleanPath.split(/[\\/]/)
			let fileName = pathParts[pathParts.length - 1] || ''
			try {
				fileName = decodeURIComponent(fileName)
			} catch (error) {
				fileName = '饮食照片_' + Date.now() + '_' + (index + 1) + '.jpg'
			}
			if (!fileName || fileName.indexOf('.') === -1) {
				fileName = '饮食照片_' + Date.now() + '_' + (index + 1) + '.jpg'
			}
			return fileName
		},
		async uploadDietPhotos(filePaths, patientId, tempFiles) {
			const token = ++this.dietUploadToken
			this.dietRequestSequence += 1
			this.dietUploading = true
			let successCount = 0
			let failCount = 0
			try {
				for (let index = 0; index < filePaths.length; index++) {
					if (token !== this.dietUploadToken || !this.visible ||
						patientId !== this.archivePatientId) break
					uni.showLoading({
						title: '上传中 ' + (index + 1) + '/' + filePaths.length,
						mask: true
					})
					try {
						const uploadResult = await postFilesUploadApi({
							filePath: filePaths[index],
							name: 'file',
							dir: 'meal'
						})
						const url = this.extractAttachmentUrl(uploadResult)
						if (!url) throw new Error('文件地址解析失败')
						const metadata = {
							category: '饮食记录',
							fileName: this.buildDietFileName(filePaths[index], uploadResult, index),
							url
						}
						const tempFile = tempFiles[index]
						if (tempFile && Number(tempFile.size) > 0) {
							metadata.fileSize = Number(tempFile.size)
						}
						await postPatientsByIdAttachmentsApi({ id: patientId, data: metadata })
						successCount += 1
					} catch (error) {
						if (token !== this.dietUploadToken) break
						failCount += 1
						console.warn('[patientArchivePop] 饮食照片上传失败', error)
					}
				}
			} finally {
				uni.hideLoading()
				if (token === this.dietUploadToken) this.dietUploading = false
			}
			if (token !== this.dietUploadToken || !this.visible ||
				patientId !== this.archivePatientId) return
			if (successCount > 0) await this.loadDietPhotos()
			if (successCount > 0 && failCount === 0) {
				uni.showToast({ title: '照片上传成功', icon: 'success' })
			} else if (successCount > 0) {
				uni.showToast({ title: '成功' + successCount + '张，失败' + failCount + '张', icon: 'none' })
			} else if (failCount > 0) {
				uni.showToast({ title: '照片上传失败，请重试', icon: 'none' })
			}
		},
		previewDietPhoto(index) {
			const current = this.dietPhotos[index]
			if (!current) return
			const urls = this.dietPhotos.map(photo => photo.url).filter(url => !!url)
			uni.previewImage({ current: current.url, urls })
		},
		previewDischargeFile() {
			const url = this.dischargeFileUrl
			if (!url) return
			const previewName = url + ' ' + this.dischargeFileName
			if (/\.(jpe?g|png|gif|bmp|webp)(\?|#|$)/i.test(previewName) || /^data:image\//i.test(url)) {
				uni.previewImage({ current: url, urls: [url] })
				return
			}
			uni.showLoading({ title: '正在打开...', mask: true })
			uni.downloadFile({
				url,
				success: result => {
					if (result.statusCode === 200 && result.tempFilePath) {
						uni.openDocument({
							filePath: result.tempFilePath,
							showMenu: true,
							fail: () => uni.showToast({ title: '文件暂不支持预览', icon: 'none' })
						})
					} else {
						uni.showToast({ title: '文件下载失败', icon: 'none' })
					}
				},
				fail: () => uni.showToast({ title: '文件下载失败', icon: 'none' }),
				complete: () => uni.hideLoading()
			})
		},
		async loadProfile() {
			const patientId = this.archivePatientId
			this.resetDietState()
			if (!patientId) {
				this.requestSequence += 1
				this.profileData = {}
				this.avatarError = false
				this.profileLoading = false
				return
			}
			const sequence = ++this.requestSequence
			this.profileData = {}
			this.avatarError = false
			this.profileLoading = true
			try {
				const result = await getPatientsByIdProfileApi({ id: patientId })
				if (sequence !== this.requestSequence || !this.visible) return
				let payload = result || {}
				if (payload.data && payload.data.patient) payload = payload.data
				if (!payload.patient && !payload.medicalRecord && payload.data) payload = payload.data
				this.profileData = payload
			} catch (error) {
				console.warn('[patientArchivePop] 患者档案加载失败', error)
			} finally {
				if (sequence === this.requestSequence) {
					this.profileLoading = false
					this.loadDietPhotos()
				}
			}
		},
		/**
				 * 地址转经纬度 高德http地理编码
				 */
		async getGeoByAddress(address, city = '') {
			// 先转为字符串兜底，再 trim
			const addrStr = String(address ?? '').trim()
			if (!addrStr) throw new Error('地址不能为空')
			const data = {
				address: addrStr, city: ''
			}

			const res = await getAmapGeocode(data)

			if (!res?.geocodes?.length) {
				throw new Error('地址解析无结果')
			}
			const item = res.geocodes[0]
			const [longitude, latitude] = item.location.split(',')

			return {
				latitude: Number(latitude),
				longitude: Number(longitude),
				formattedAddress: item.formatted_address || addrStr
			}
		},
		/**
	 * 唤起高德导航App 【App端】
	 * mode: 0驾车，1公交，2步行，3骑行
	 */
		openAmapNav(lat, lng, destName) {
			// #ifdef APP-PLUS
			if (typeof plus === 'undefined') {
				uni.openLocation({
					latitude: lat,
					longitude: lng,
					name: destName,
					address: destName,
					fail: () => uni.showToast({ title: '地图打开失败', icon: 'none' })
				})
				return
			}
			const url = `amapuri://route/plan/?dlat=${lat}&dlon=${lng}&dname=${encodeURIComponent(destName)}&dev=0&t=0`
			plus.runtime.openURL(url, (err) => {
				uni.showModal({
					title: "提示",
					content: "未检测到高德地图App，是否使用小程序地图打开？",
					success: (res) => {
						if (res.confirm) {
							uni.openLocation({
								latitude: lat,
								longitude: lng,
								name: destName,
								address: destName,
								fail: () => uni.showToast({ title: '地图打开失败', icon: 'none' })
							})
						}
					}
				})
			})
			// #endif
			// 小程序 / H5 兜底
			// #ifndef APP-PLUS
			uni.openLocation({
				latitude: lat,
				longitude: lng,
				name: destName,
				address: destName,
				fail: () => uni.showToast({ title: '地图打开失败', icon: 'none' })
			})
			// #endif
		},

		async goNav() {
			try {
				uni.showLoading({ title: "解析地址中..." })
				const data = {
					address: this.address,

				}
				console.log(this.address)
				const geo = await this.getGeoByAddress(this.address);
				console.log("得到经纬度：", geo)
				this.destLat = geo.latitude;
				this.destLng = geo.longitude;
				uni.hideLoading();
				// App：尝试唤起高德App；小程序直接走 uni.openLocation
				// #ifdef APP-PLUS
				this.openAmapNav(geo.latitude, geo.longitude, geo.formattedAddress)
				// #endif
				// #ifdef MP-WEIXIN
				uni.openLocation({
					latitude: geo.latitude,
					longitude: geo.longitude,
					name: geo.formattedAddress,
					address: geo.formattedAddress,
					fail: () => uni.showToast({ title: '打开地图失败', icon: 'none' })
				})
				// #endif
			} catch (e) {
				uni.hideLoading();
				uni.showToast({
					title: e?.message || "解析地址失败",
					icon: "none"
				})
			}
		},
		close() {
			this.requestSequence += 1
			this.profileLoading = false
			this.resetDietState()
			uni.hideLoading()
			this.$emit('update:visible', false)
			this.$emit('close')
		}
	}
}
</script>
<style scoped>
.archive-popup {
	width: 100vw;
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #f5f7fb;
	overflow: hidden;
}

.archive-header {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: calc(22rpx + env(safe-area-inset-top)) 24rpx 20rpx;
	background: #ffffff;
	border-bottom: 1rpx solid #edf1f7;
}

.title-wrap {
	display: flex;
	align-items: center;
	min-width: 0;
}

.title-icon {
	width: 56rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 14rpx;
	border-radius: 18rpx;
	background: #eef4ff;
	flex-shrink: 0;
}

.header-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #172033;
}

.close-btn {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.archive-scroll {
	flex: 1 1 0;
	height: 0;
	min-height: 0;
	overflow: hidden;
	-webkit-overflow-scrolling: touch;
	padding: 22rpx 24rpx;
	box-sizing: border-box;
}

.loading-row {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 0 18rpx;
}

.loading-text {
	margin-left: 10rpx;
	font-size: 23rpx;
	color: #8b96aa;
}

.hero-card,
.archive-card {
	background: #ffffff;
	border-radius: 20rpx;
	box-shadow: 0 8rpx 24rpx rgba(28, 45, 85, 0.04);
	box-sizing: border-box;
}

.hero-card {
	display: flex;
	align-items: center;
	padding: 28rpx;
}

.hero-avatar {
	width: 96rpx;
	height: 96rpx;
	margin-right: 22rpx;
	border-radius: 28rpx;
	background: #eef4ff;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	flex-shrink: 0;
}

.avatar-image {
	width: 96rpx;
	height: 96rpx;
}

.hero-info {
	flex: 1;
	min-width: 0;
}

.hero-name-row,
.hero-sub-row {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}

.hero-name {
	margin-right: 14rpx;
	font-size: 34rpx;
	font-weight: 700;
	color: #182338;
}

.hero-gender-age {
	font-size: 25rpx;
	color: #677085;
}

.hero-sub-row {
	margin-top: 12rpx;
	justify-content: space-between;
	font-size: 24rpx;
	color: #677085;
}

.source-tag {
	padding: 4rpx 12rpx;
	border: 1rpx solid #b7e4cd;
	border-radius: 8rpx;
	color: #18a566;
	font-size: 20rpx;
}

.archive-card {
	margin-top: 20rpx;
	padding: 26rpx;
}

.card-title {
	margin-bottom: 20rpx;
	font-size: 29rpx;
	font-weight: 700;
	color: #182338;
}

.identity-grid {
	display: flex;
	flex-wrap: wrap;
}

.identity-field {
	width: 50%;
	display: flex;
	flex-direction: column;
	padding: 0 16rpx 24rpx 0;
	box-sizing: border-box;
}

.field-label {
	display: block;
	margin-bottom: 8rpx;
	font-size: 22rpx;
	line-height: 1.45;
	color: #96a0b5;
}

.field-value,
.detail-value {
	font-size: 26rpx;
	line-height: 1.5;
	color: #344054;
	word-break: break-all;
}

.field-value.strong {
	color: #2563ff;
	font-weight: 600;
}

.detail-row {
	padding: 18rpx 0;
	border-top: 1rpx solid #f0f2f7;
}

.detail-value {
	display: block;
	margin-top: 8rpx;
}

.history-block {
	padding-bottom: 18rpx;
}

.archive-footer {
	flex-shrink: 0;
	padding: 16rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
	background: #ffffff;
	border-top: 1rpx solid #edf1f7;
}

.notice-wrap {
	background-color: #fff9e8;
	border: 1rpx solid #ffe6b3;
	border-radius: 20rpx;
	padding: 20rpx 30rpx;
}

.notice-title {
	font-size: 26rpx;
	color: #b34700;
	font-weight: bold;
	margin-bottom: 20rpx;
}

.notice-content {
	font-size: 24rpx;
	color: #66331a;
	line-height: 1.7;
}

.section-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
}

.section-title-wrap {
	display: flex;
	align-items: center;
	min-width: 0;
}

.section-title {
	margin-left: 10rpx;
	font-size: 29rpx;
	font-weight: 700;
	color: #182338;
}

.section-status {
	margin-left: 12rpx;
	padding: 5rpx 12rpx;
	border: 1rpx solid transparent;
	border-radius: 8rpx;
	font-size: 19rpx;
	line-height: 1.35;
}

.section-status.green {
	color: #159a60;
	background: #edfbf4;
	border-color: #c7efdc;
}

.section-status.orange {
	color: #ea580c;
	background: #fff7ed;
	border-color: #fed7aa;
}

.section-status.muted {
	color: #8a94a6;
	background: #f5f7fa;
	border-color: #e7ebf1;
}

.discharge-card {
	border: 1rpx solid #dcf3e8;
	background: linear-gradient(180deg, #f5fcf8 0%, #ffffff 36%);
}

.diet-card {
	border: 1rpx solid #ffead5;
	background: linear-gradient(180deg, #fffaf4 0%, #ffffff 30%);
}

.discharge-summary-grid {
	display: flex;
	margin-top: 22rpx;
}

.summary-item {
	width: 48%;
	padding: 20rpx;
	border-radius: 16rpx;
	box-sizing: border-box;
}

.summary-blue {
	margin-right: 4%;
	background: #eef5ff;
}

.summary-gray {
	background: #f6f8fb;
}

.summary-label-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.summary-label {
	font-size: 23rpx;
	font-weight: 600;
	color: #475467;
}

.summary-source {
	margin-left: 8rpx;
	font-size: 18rpx;
	color: #98a2b3;
}

.summary-value {
	display: block;
	margin-top: 14rpx;
	font-size: 26rpx;
	font-weight: 500;
	line-height: 1.55;
	color: #344054;
	word-break: break-all;
}

.summary-value.blue {
	color: #2563ff;
}

.discharge-file-box {
	margin-top: 20rpx;
	padding: 20rpx;
	border: 1rpx dashed #a9dfc4;
	border-radius: 16rpx;
	background: #f7fdf9;
}

.file-kicker {
	font-size: 20rpx;
	color: #18a566;
}

.file-main-row {
	display: flex;
	align-items: center;
	margin-top: 8rpx;
}

.file-name {
	flex: 1;
	min-width: 0;
	font-size: 26rpx;
	font-weight: 600;
	line-height: 1.5;
	color: #26364d;
	word-break: break-all;
}

.uploaded-badge {
	flex-shrink: 0;
	margin-left: 14rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	font-size: 20rpx;
	color: #18a566;
	background: #e7f8ef;
}

.file-desc {
	display: block;
	margin-top: 10rpx;
	font-size: 21rpx;
	line-height: 1.65;
	color: #8792a5;
}

.discharge-empty,
.diet-empty {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 20rpx;
	padding: 28rpx 20rpx;
	border-radius: 16rpx;
	background: #f7f9fb;
}

.discharge-empty-text,
.diet-empty-text {
	margin-left: 10rpx;
	font-size: 23rpx;
	color: #98a2b3;
}

.diet-upload-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 60rpx;
	margin-top: 22rpx;
	border: 1rpx solid #fdba74;
	border-radius: 10rpx;
	background: #fff7ed;
}

.diet-upload-text {
	margin-left: 10rpx;
	font-size: 26rpx;
	font-weight: 600;
	color: #ea580c;
}

.diet-tip {
	display: block;
	margin-top: 12rpx;
	font-size: 21rpx;
	line-height: 1.5;
	color: #98a2b3;
}

.diet-photo-grid {
	display: flex;
	flex-wrap: wrap;
	margin-top: 18rpx;
}

.diet-photo-item {
	width: 31.8%;
	height: 196rpx;
	margin-right: 2.3%;
	margin-bottom: 14rpx;
	border-radius: 14rpx;
	overflow: hidden;
	background: #f2f4f7;
}

.diet-photo-item:nth-child(3n) {
	margin-right: 0;
}

.diet-photo-image {
	width: 100%;
	height: 100%;
	display: block;
}

.diet-empty {
	background: #fffaf5;
}

.history-card {
	margin-bottom: 8rpx;
}

.service-task-page {
	/* padding: 24rpx; */
	background-color: #f7f8fa;
	margin-bottom: 20rpx;
	/* min-height: 100vh; */
}

.tip-box {
	background: #fffbe8;
	border-radius: 20rpx;
	padding: 20rpx 30rpx;
	margin-bottom: 24rpx;
	border: 1rpx solid #ffe58f;
}

.tip-title {
	display: flex;
	align-items: center;
	font-weight: bold;
	font-size: 28rpx;
	color: #ad6800;
	margin-bottom: 16rpx;
}

.tip-title u-icon {
	margin-right: 8rpx;
}

.tip-row {
	font-size: 26rpx;
	color: #874d00;
	line-height: 1.6;
	margin: 6rpx 0;
}

.label {
	font-weight: 500;
}

.patient-card {
	background: #ffffff;
	border-radius: 24rpx;
	padding: 32rpx;
}

.card-header {
	display: flex;
	align-items: center;
	margin-bottom: 30rpx;
}

.avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 16rpx;
	background: #e8f2ff;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 20rpx;
}

.name-line {
	display: flex;
	align-items: baseline;
}

.name {
	font-size: 36rpx;
	font-weight: bold;
	color: #222;
	margin-right: 12rpx;
}

.sub {
	font-size: 28rpx;
	color: #666;
}

.tag {
	display: flex;
	align-items: center;
	color: #165cf5;
	font-size: 26rpx;
	margin-top: 8rpx;
}

.tag u-icon {
	margin-right: 6rpx;
}

.cell {
	display: flex;
	align-items: flex-start;
	background: #f7f8fa;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 16rpx;
}

.cell u-icon {
	margin-top: 4rpx;
	margin-right: 16rpx;
}

.cell-content {
	flex: 1;
}

.cell-label {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 8rpx;
}

.cell-value {
	font-size: 24rpx;
	color: #165cf5;
	font-weight: 500;
}

.nav-btn {
	width: 100%;
	margin-top: 20rpx;
	border-radius: 999rpx;
	height: 84rpx;
	font-size: 30rpx;
}

.diet-photo-scroll {
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
}

.diet-photo-wrap {
	display: flex;
	flex-wrap: nowrap;
	gap: 12rpx;
}

.diet-photo-item {
	flex: 0 0 calc((100% - 24rpx) / 3);
}

.img-box {
	position: relative;
	width: 100%;
	height: 0;
	padding-top: 100%;
	overflow: hidden;
	border-radius: 16rpx;
}

.diet-photo-image {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
}

.service-record-page {
	padding: 24rpx;
	background-color: #f8fafc;
	min-height: 100vh;
	font-size: 28rpx;
}

.tip-card {
	background: #fff9e6;
	border-radius: 20rpx;
	padding: 24rpx;
	margin-bottom: 24rpx;
	border: 1rpx solid #ffeeba;
}

.tip-title {
	display: flex;
	align-items: center;
	font-weight: bold;
	color: #9c5c00;
	margin-bottom: 12rpx;
}

.tip-title text {
	margin-left: 8rpx;
}

.tip-row {
	color: #7b4b00;
	margin-bottom: 8rpx;
}

.tip-desc {
	color: #7b4b00;
	line-height: 1.6;
}

.record-wrap {
	background: #ffffff;
	border-radius: 20rpx;
	padding: 28rpx;
	/* border: 1rpx solid #dcfce7; */
	margin-bottom: 20rpx;
}

.record-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 12rpx;
}

.head-left {
	display: flex;
	align-items: center;
}

.head-title {
	font-size: 28rpx;
	font-weight: bold;
	margin-left: 8rpx;
	color: #1f2937;
}

.head-sub {
	color: #6b7280;
	font-size: 24rpx;
	margin-bottom: 24rpx;
}

.record-item {
	background: #f9fafb;
	border-radius: 20rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;
}

.item-header {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 16rpx;
}

.item-time {
	color: #9ca3af;
	margin-left: auto;
	font-size: 24rpx;

}

.time-line {
	display: flex;
	align-items: center;
	margin-bottom: 16rpx;
	font-size: 24rpx;

}

.time-text {
	margin-left: 8rpx;
	font-weight: 500;

}

.item-desc {
	color: #374151;
	line-height: 1.6;
	margin-bottom: 20rpx;
	font-size: 28rpx;

}

.info-row {
	display: flex;
	gap: 16rpx;
	margin-bottom: 20rpx;
}

.info-cell {
	flex: 1;
	background: #fff;
	padding: 16rpx;
	border-radius: 16rpx;
}

.info-cell .flex-start {
	color: #9ca3af;
	gap: 10rpx;
	font-size: 24rpx;
}

.cell-val {
	margin-top: 8rpx;
	color: #333;
	font-size: 26rpx;

}

.block-title {
	font-weight: bold;
	margin-bottom: 8rpx;
	font-size: 28rpx;
}

.block-text {
	line-height: 1.6;
	color: #333;
	font-size: 28rpx;
}

.block-green {
	background: #ecfdf5;
	padding: 20rpx;
	border-radius: 16rpx;
	margin: 12rpx 0;
}

.block-blue {
	background: #eff6ff;
	padding: 20rpx;
	border-radius: 16rpx;
}
</style>
