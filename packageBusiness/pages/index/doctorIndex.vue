<template>
	<view class="page-doctor-index">
		<view class="top-panel">
			<view class="header">
				<view class="header-info">
					<view class="title-wrap">
						<view class="icon-doc"></view>
						<view class="title">医生工作台</view>
					</view>
					<view class="sub-title">术后患者全流程管理</view>
				</view>
				<!-- <view class="patient-count">
          <text class="count-num">{{ total }}</text>
          <text class="count-label">位患者</text>
        </view> -->
			</view>
			<view class="patient-count">
				<text class="count-label">当前医生账号仅展示绑定到该医生的用户与健康管理群，已显示 </text>
				<text class="count-num">{{ total }}</text>
				<text class="count-label">位患者</text>
			</view>
			<view class="search-wrap">
				<u-icon name="search" color="#98a2b3" size="21"></u-icon>
				<input v-model="keyword" class="search-input" placeholder="搜索患者姓名、手机号、手术名称"
					placeholder-class="search-placeholder" confirm-type="search" @input="onSearchInput"
					@confirm="resetAndLoad" />
				<view v-if="keyword" class="search-clear" @click="clearKeyword">
					<u-icon name="close-circle-fill" color="#c0c6d2" size="18"></u-icon>
				</view>
			</view>

			<view class="filter-row">
				<picker mode="selector" :range="sortNames" :value="sortIndex" @change="onSortChange">
					<view class="filter-item">
						<u-icon :name="sort === 'desc' ? 'arrow-down' : 'arrow-up'" color="#2563eb" size="16"></u-icon>
						<text class="filter-text">{{ sort === 'desc' ? '手术日期倒序' : '手术日期正序' }}</text>
					</view>
				</picker>
				<picker mode="selector" :range="departmentNames" :value="departmentIndex" @change="onDepartmentChange">
					<view class="filter-item">
						<u-icon name="home" color="#2563eb" size="16"></u-icon>
						<text class="filter-text">{{ currentDepartmentName }}</text>
						<u-icon name="arrow-down" color="#667085" size="13"></u-icon>
					</view>
				</picker>

			</view>

			<view class="date-row">
				<view class="quick-date-list">
					<view v-for="item in quickDateOptions" :key="item.value" class="time-tab-item"
						:class="{ active: timeType === item.value }" @click="selectQuickDate(item.value)">
						{{ item.label }}
					</view>
				</view>
			</view>
		</view>

		<scroll-view scroll-y class="patient-scroll" refresher-enabled :refresher-triggered="refreshing"
			@refresherrefresh="handlePatientRefresh" @scrolltolower="loadMorePatients">
			<view class="list-tip">
				<text>共 {{ total }} 位患者记录</text>
				<!-- <text class="right">按 surgery_date {{ sort === 'desc' ? '倒序' : '正序' }}</text> -->
			</view>

			<view v-if="listLoading && page === 1" class="state-card">
				<u-loading-icon mode="circle" color="#2563eb" size="28"></u-loading-icon>
				<text>患者列表加载中...</text>
			</view>

			<view v-else-if="!patientList.length" class="state-card empty-card">
				<u-icon name="account" color="#cbd5e1" size="48"></u-icon>
				<text class="empty-title">暂无符合条件的患者</text>
				<text class="empty-desc">可调整搜索词、科室或手术日期后重试</text>
			</view>

			<template v-else>
				<view class="patient-item" v-for="item in patientList" :key="item.id">
					<view class="patient-card-head">
						<view class="left-avatar">
							<image v-if="item.avatar" :src="item.avatar" mode="aspectFill" class="avatar-img"></image>
							<text v-else class="avatar-text">{{ item.avatarText }}</text>
						</view>
						<view class="patient-base">
							<view class="name-row">
								<text class="name">{{ item.name }}</text>
								<text v-if="item.genderText" class="gender">{{ item.genderText }}</text>
								<text v-if="item.ageText" class="age">{{ item.ageText }}</text>
							</view>
							<view class="patient-meta">
								<text v-if="item.departmentName">{{ item.departmentName }}</text>
								<text v-if="item.inpatientNo">住院号：{{ item.inpatientNo }}</text>
							</view>
						</view>
						<button class="btn-chat" @click="showMessage(item)">查看沟通记录</button>
						<button class="btn-chat" @click="showNote(item)">客服留言</button>
					</view>

					<!-- 状态卡片：使用外层 item，不再二次循环 -->
					<view class="status-card">
						<view class="card-header">
							<view class="title">近期状态</view>
							<view class="time">{{ statusCard(item).cardTime || '暂无时间' }}</view>
						</view>
						<view class="grid-row">
							<view class="item">
								<view class="label">体重</view>
								<view class="value">{{ statusCard(item).weight || '--' }}kg</view>
							</view>
							<view class="item">
								<view class="label">血压</view>
								<view class="value">{{ statusCard(item).bp || '--/-- mmHg' }}</view>
							</view>
						</view>
						<view class="grid-row">
							<view class="item">
								<view class="label">血糖</view>
								<view class="value">{{ statusCard(item).glucose || '--' }}mmol/L</view>
							</view>
							<view class="item">
								<view class="label">睡眠</view>
								<view class="value">{{ statusCard(item).sleep || '--' }}小时</view>
							</view>
						</view>
					</view>

					<view class="card-footer">
						<view class="time-row">
							<u-icon name="clock" color="#667085" size="15"></u-icon>
							<text>手术时间：{{ item.surgeryDate || '待补充' }}</text>
						</view>
						<view class="btn-archive" @click="routeTo(item.id)">
							<text>查看详情报告</text>
							<u-icon name="arrow-right" color="#2563eb" size="14"></u-icon>
						</view>
					</view>
				</view>


				<u-loadmore :status="loadmoreStatus" loadmore-text="上拉加载更多" loading-text="正在加载..." nomore-text="没有更多患者了"
					@loadmore="loadMorePatients"></u-loadmore>
			</template>
		</scroll-view>

		<message-pop v-if="messagePopupVisible" role="DOCTOR" :patient-id="activePatientId"
			:conversation-id="activePatientId" :current-user-id="currentUserId" :show-input="false"
			:custom-navigation="true" @close="closeMessagePopup"></message-pop>

		<u-popup :show="customDateVisible" mode="center" :round="32" :zIndex="10090"
			:overlayStyle="{ zIndex: 10080, backgroundColor: 'rgba(15, 23, 42, 0.45)' }" :safeAreaInsetBottom="false"
			:closeOnClickOverlay="true" @close="closeCustomDatePopup">
			<view class="custom-date-modal" @click.stop>
				<view class="custom-date-header">
					<text class="custom-date-title">自定义手术时间范围</text>
					<view class="custom-date-close" @click="closeCustomDatePopup">
						<u-icon name="close" color="#98a2b3" size="20"></u-icon>
					</view>
				</view>

				<view class="custom-date-field">
					<text class="custom-date-label">起始日期</text>
					<picker mode="date" :value="customFrom" :end="customTo || today" @change="onCustomFromChange">
						<view class="custom-date-input">
							<text>{{ formatDateDisplay(customFrom) }}</text>
							<u-icon name="calendar" color="#1f2937" size="25"></u-icon>
						</view>
					</picker>
				</view>

				<view class="custom-date-field">
					<text class="custom-date-label">截止日期</text>
					<picker mode="date" :value="customTo" :start="customFrom" :end="today" @change="onCustomToChange">
						<view class="custom-date-input">
							<text>{{ formatDateDisplay(customTo) }}</text>
							<u-icon name="calendar" color="#1f2937" size="25"></u-icon>
						</view>
					</picker>
				</view>

				<view class="custom-date-actions">
					<view class="custom-date-cancel" @click="closeCustomDatePopup">取消</view>
					<view class="custom-date-confirm" @click="confirmCustomDate">确认筛选</view>
				</view>
			</view>
		</u-popup>
		<u-popup class="msg-pop" :show="showPopup" mode="bottom" border-radius="24rpx" width="100%" height="80vh"
			closeable @close="showPopup = false">
			<view class="msg-popup-wrap">
				<!-- 标题区域 -->
				<view class="popup-header">
					<view class="header-left">
						<u-icon name="file-text" color="#ff9500" size="40rpx"></u-icon>
						<view class="header-title">
							<view class="main-title">客服留言</view>
							<view class="popup-sub-title">{{ patientName }} · 客服沟通同步</view>
						</view>
					</view>
				</view>

				<!-- 留言列表滚动区 -->
				<scroll-view scroll-y class="msg-list">
					<view v-if="doctorMessage && doctorMessage.length > 0">
						<view class="msg-item"
							:class="{ 'item-focus': item.priority === 'IMPORTANT', 'item-replied': !!item.replyContent }"
							v-for="(item, idx) in doctorMessage" :key="idx">
							<!-- 顶部：标题 + 标签 + 客服、时间 -->
							<view class="item-head">
								<view class="head-left">
									<view class="item-title">{{ item.question }}</view>
									<view class="tag-group">
										<u-tag plain v-if="item.priority === 'IMPORTANT'" text="紧急" size="mini"
											type="warning" />
										<u-tag plain v-else-if="item.priority === 'NORMAL'" text="普通" size="mini"
											type="primary" />
										<u-tag plain v-if="!item.replied" text="待回复" size="mini" type="error" />
										<u-tag plain v-else text="已回复" size="mini" type="success" />
									</view>
								</view>
								<view class="sender-time">
									<view class="sender">{{ item.noteBy || '客服' }}</view>
									<view class="time">{{ formatDate(item.noteTime) }}</view>
								</view>
							</view>

							<!-- 问题详情 -->
							<view class="item-question">{{ item.questionDetail }}</view>
							<view class="yellow-wrapper">
								<view class="yellow-label">客服补充说明</view>
								<view class="yellow-value">{{ item.supplementaryNote || '暂无补充' }}</view>

							</view>

							<!-- 关联用户情况 折叠面板 -->
							<view class="collapse-wrap">
								<view class="collapse-title" @click="toggleCollapse(idx)">
									<u-icon :name="collapseMap[idx] ? 'arrow-up' : 'arrow-down'" size="28rpx"></u-icon>
									关联用户情况
								</view>
								<view v-if="collapseMap[idx]" class="collapse-content">
									<view class="row-item" v-if="item.patientContext && item.patientContext.disease">
										<text class="label">疾病：</text>{{ item.patientContext.disease }}
									</view>
									<view class="row-item"
										v-if="item.patientContext && item.patientContext.surgeryType">
										<text class="label">手术类型：</text>{{ item.patientContext.surgeryType }}
									</view>
									<view class="row-item" v-if="item.patientContext && item.patientContext.symptoms">
										<text class="label">主要症状：</text>{{ item.patientContext.symptoms }}
									</view>
									<view class="row-item"
										v-if="item.patientContext && item.patientContext.recentCommunicationSummary">
										<text class="label">最近沟通摘要：</text>{{
											item.patientContext.recentCommunicationSummary }}
									</view>

								</view>
							</view>

							<!-- 附件（示例：attachments 数组，name + url） -->
							<view v-if="item.attachments && item.attachments.length" class="attach-wrap">
								<view class="file-item" v-for="(file, fIdx) in item.attachments" :key="fIdx"
									@click="previewFile(file)">
									<u-icon name="file" size="28rpx" color="#2979ff"></u-icon>
									<text class="file-name">{{ file.name }}</text>
								</view>
							</view>

							<!-- 如果已经回复，回显回复内容 -->
							<view v-if="item.replyContent" class="replied-block">
								<view class="replied-label">已回复建议</view>
								<view class="replied-text">{{ item.replyContent }}</view>
							</view>

							<!-- 回复输入框 + 提交按钮：未回复才展示 -->
							<view v-if="!item.replyContent" class="reply-area">
								<textarea class="reply-input" :placeholder="'输入给客服的回复建议，提交后同步到 PC 客服端...'"
									v-model="item.localReply" />
								<view class="submit-row">
									<text class="tip-small">回复后将同步到 PC 客服端</text>
									<view>
										<u-button size="small" type="primary"
											:disabled="!item.localReply || !item.localReply.trim()"
											@click="handleSubmitReply(item, idx)">
											提交回复
										</u-button>
									</view>
								</view>
							</view>
						</view>
					</view>

					<!-- 空状态 -->
					<view v-else class="empty-wrap">
						<u-icon name="chat" color="#ccc" size="80rpx"></u-icon>
						<view class="empty-text">暂无客服留言</view>
					</view>
				</scroll-view>

				<!-- 底部提示 + 关闭按钮 -->
				<view class="popup-footer">
					<view class="tip-text">留言仅用于医生团队内部处理，不影响群聊公开记录</view>

					<!-- <view>
						<u-button type="primary"  size="small"  @click="showPopup = false">关闭</u-button>
					</view> -->
				</view>
			</view>
		</u-popup>


		<myTabbar :current="1"></myTabbar>
	</view>
</template>

<script>
import myTabbar from '@/components/myTabbar.vue'
import MessagePop from '@/components/pop/messagePop.vue'
import {
	getDoctorPatientsApi,
	getDictDepartmentsApi,
	getPatientsByIdDoctorNotesApi,
	putDoctorNotesByIdReadApi,
	getAuthMeApi,
	getDoctorPatientsByIdArchiveApi,
	getMeScalesPsqiSubmissionsApi,
	putDoctorNotesByIdApi
} from '@/api/frontApikit.js'

export default {
	components: {
		myTabbar,
		MessagePop
	},
	data() {
		return {
			cardTime: '',
			sleepHour: null,
			doctorDictId: '',
			patientName: "",
			showPopup: false,
			collapseMap: {},
			doctorMessage: [],
			userInfo: {},
			keyword: '',
			departmentId: '',
			departmentList: [{
				id: '',
				name: '全部科室'
			}],
			departmentIndex: 0,
			from: '',
			to: '',
			customFrom: '',
			customTo: '',
			customDateVisible: false,
			today: '',
			sort: 'desc',
			sortIndex: 0,
			sortNames: ['手术日期倒序', '手术日期正序'],
			quickDateOptions: [{
				value: 'all',
				label: '全部'
			},
			{
				value: '7d',
				label: '近7天'
			},
			{
				value: '30d',
				label: '近30天'
			},
			{
				value: 'custom',
				label: '自定义'
			}
			],
			timeType: 'all',
			page: 1,
			pageSize: 20,
			patientList: [],
			total: 0,
			hasMore: false,
			listLoading: false,
			refreshing: false,
			searchTimer: null,
			messagePopupVisible: false,
			activePatientId: '',
			fetchedArchiveIds: new Set(),
			fetchedPsqiIds: new Set()
		}
	},
	computed: {
		// 这里改成接收 item 入参！不要直接依赖 this.item
		statusCard() {
			return (item) => {
				const archive = item.archive || {}
				const w = archive.weight || {}
				const bgp = archive.bloodGlucosePressure || {}
				const bpLatest = bgp.bloodPressure ? bgp.bloodPressure.latest : null
				const gluLatest = bgp.glucose ? bgp.glucose.latest : null
				const sleepInfo = item.sleepInfo

				let weightVal = '--'
				let weightTime = ''
				if (w.latest && w.latest.weightKg != null) {
					weightVal = w.latest.weightKg
					weightTime = w.latest.date
				}

				let bpVal = '--/-- mmHg'
				let bpTime = ''
				if (bpLatest && bpLatest.sbp != null && bpLatest.dbp != null) {
					bpVal = bpLatest.sbp + '/' + bpLatest.dbp + ' mmHg'
					bpTime = bpLatest.date
				}

				let glucoseVal = '--'
				let gluTime = ''
				if (gluLatest && gluLatest.value != null && gluLatest.value !== '') {
					glucoseVal = gluLatest.value
					gluTime = gluLatest.date
				}

				let sleepVal = '--'
				let sleepTime = ''
				if (sleepInfo && sleepInfo.actualSleepHours != null) {
					sleepVal = sleepInfo.actualSleepHours
					sleepTime = this.formatDate(sleepInfo.createTime)
				}

				// 收集全部有效原始时间字符串
				const rawTimes = [weightTime, bpTime, gluTime, sleepTime].filter(Boolean)

				let cardTime = '暂无时间'
				if (rawTimes.length) {
					// 按时间戳比较，取最大
					const latestRaw = rawTimes.reduce((a, b) => {
						return new Date(a) > new Date(b) ? a : b
					})
					// 如果 latestRaw 还没经过 formatDate，在这里格式化；
					// 注意：sleepTime 已经 format 过，其余三个要看你的 w.latest.date / bpLatest.date 是原始时间串还是已格式化
					// 下面逻辑：如果是未格式化的原始时间，才格式化；已经格式化（sleep）直接用
					if (latestRaw === sleepTime) {
						cardTime = sleepTime
					} else {
						cardTime = this.formatDate(latestRaw)
					}
				}

				return {
					weight: weightVal,
					bp: bpVal,
					glucose: glucoseVal,
					sleep: sleepVal,
					cardTime
				}
			}
		},

		priorityMap() {
			return {
				NORMAL: '普通留言',
				IMPORTANT: '需重点关注'
			}
		},
		departmentNames() {
			return this.departmentList.map(item => item.name || item.departmentName || '未命名科室')
		},
		currentDepartmentName() {
			return this.departmentNames[this.departmentIndex] || '全部科室'
		},
		currentUserId() {
			return this.userInfo.id || this.userInfo.userId || this.userInfo.doctorId || ''
		},
		loadmoreStatus() {
			if (this.listLoading) return 'loading'
			return this.hasMore ? 'loadmore' : 'nomore'
		}
	},
	onLoad() {
		this.userInfo = this.readCurrentUser()
		this.today = this.formatDate(new Date())
		this.bootstrap()
		this.getRole()
	},
	onReachBottom() {
		this.loadMorePatients()
	},
	onPullDownRefresh() {
		this.handlePatientRefresh()
	},
	beforeDestroy() {
		this.clearSearchTimer()
	},
	methods: {
		formatDate(val) {
			if (!val) return ''
			// 按你项目已有日期格式化工具替换
			return new Date(val).toLocaleString()
		},
		toggleCollapse(idx) {
			this.$set(this.collapseMap, idx, !this.collapseMap[idx])
		},
		previewFile(file) {
			// 预览图片 / 打开文件逻辑，自行实现
			uni.downloadFile({
				url: file.url,
				success(res) {
					uni.openDocument({ filePath: res.tempFilePath })
				}
			})
		},
		async handleSubmitReply(item, idx) {
			const content = (item.localReply || '').trim()
			if (!content) {
				uni.showToast({ title: '请输入回复内容', icon: 'none' })
				return
			}
			try {

				await putDoctorNotesByIdApi({ id: item.id, replyContent: content })
				
				uni.showToast({ title: '回复成功' })
				// 本地更新状态
				this.showPopup =false
			} catch (err) {
				uni.showToast({ title: '提交失败', icon: 'none' })
				console.error(err)
			}
		},
		formatTime(dateStr) {
			if (!dateStr) return ''
			const d = new Date(dateStr)
			if (isNaN(d.getTime())) return ''
			const y = d.getFullYear()
			const m = String(d.getMonth() + 1).padStart(2, '0')
			const day = String(d.getDate()).padStart(2, '0')
			const h = String(d.getHours()).padStart(2, '0')
			const min = String(d.getMinutes()).padStart(2, '0')
			return `${y}-${m}-${day} ${h}:${min}`
		},
		async bootstrap() {
			try {
				await Promise.allSettled([
					this.loadDepartments()
				])
				await this.loadPatients(true)
			} catch (e) {
				console.error('bootstrap异常', e)
			}
		},
		async getRole() {
			try {
				const result = await getAuthMeApi({})
				this.doctorDictId = result.doctorDictId
				console.log(22222222, result)
			} catch (error) {
				console.log(error)
			}
		},
		showNote(item) {
			console.log(item)
			this.showPopup = true;
			this.getPatientsByIdDoctorNotes(item)
		},
		async getPatientsByIdDoctorNotes(item) {
			try {
				this.patientName = item.name
				const result = await getPatientsByIdDoctorNotesApi({
					patientId: item.id
				})
				this.doctorMessage = result.list;
			} catch (error) {
				console.log(error)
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
		// 新增：根据 patientId 获取最新 PSQI 睡眠时长
		async fetchLatestSleepByPatientId(patientId) {
			try {
				const res = await getMeScalesPsqiSubmissionsApi({ patientId })
				const data = res || {}
				const list = this.extractList(data)
				if (!list || list.length === 0) return null
				const sorted = list.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
				const latest = sorted[0]
				let answers = {}
				try {
					answers = JSON.parse(latest.answersJson || '{}')
				} catch {
					answers = {}
				}
				// 兼容写法，去掉 ??
				const actualSleepHours = answers.actualSleepHours || answers.q4 || null
				return {
					actualSleepHours,
					createTime: latest.createTime
				}
			} catch (err) {
				console.warn('PSQI单条异常', patientId, err)
				return null
			}
		},


		async loadDepartments() {
			try {
				const result = await getDictDepartmentsApi({})
				const list = this.extractList(result)
				const options = [{
					id: '',
					name: '全部科室'
				}].concat(
					list.map((item, index) => this.normalizeDepartment(item, index)).filter(item => item.name)
				)
				this.departmentList = this.uniqueById(options)
				this.syncDepartmentIndex()
			} catch (error) {
				this.departmentList = [{
					id: '',
					name: '全部科室'
				}]
				this.departmentIndex = 0
			}
		},
		normalizeDepartment(item, index) {
			const source = item || {}
			return {
				id: source.id || source.departmentId || source.value || '',
				name: source.name || source.departmentName || source.title || `科室${index + 1}`
			}
		},
		uniqueById(list) {
			const exists = {}
			return list.filter(item => {
				const key = item.id === undefined || item.id === null || item.id === '' ?
					`name_${item.name}` :
					String(item.id)
				if (exists[key]) return false
				exists[key] = true
				return true
			})
		},
		getLatestRecord(records = []) {
			if (!Array.isArray(records) || records.length === 0) return null
			return records.sort((a, b) => new Date(b.updateTime) - new Date(a.updateTime))[0]
		},
		syncDepartmentIndex() {
			const index = this.departmentList.findIndex(item => String(item.id) === String(this.departmentId || ''))
			this.departmentIndex = index > -1 ? index : 0
		},
		async loadPatients(reset) {
			if (this.listLoading) return
			if (reset) {
				this.page = 1
				this.hasMore = false
				this.fetchedArchiveIds = new Set()
				this.fetchedPsqiIds = new Set()
			}
			this.listLoading = true
			try {
				const result = await getDoctorPatientsApi(this.buildQuery())
				const pageData = this.normalizePageResult(result)
				let nextList = pageData.list.map((item, index) => this.normalizePatient(item, index))
				// ========== 新增：同页按id去重，保留最新 updateTime ==========
				const getSafeDate = (v) => {
					const d = new Date(v)
					return Number.isNaN(d.getTime()) ? 0 : d.getTime()
				}
				const pageMap = new Map()
				nextList.forEach(item => {
					const key = String(item.id)
					const old = pageMap.get(key)
					if (!old || getSafeDate(item.updateTime) > getSafeDate(old.updateTime)) {
						pageMap.set(key, item)
					}
				})
				nextList = Array.from(pageMap.values())
				// ==========================================================
				// 即使 nextList 为空，也要往下走，结束 loading
				const needFetchArchive = nextList.filter(p => !this.fetchedArchiveIds.has(p.id))
				const needFetchPsqi = nextList.filter(p => !this.fetchedPsqiIds.has(p.id))

				// 档案：单条捕获失败，不阻塞整批
				if (needFetchArchive.length > 0) {
					const batchSize = 5
					for (let i = 0; i < needFetchArchive.length; i += batchSize) {
						const batch = needFetchArchive.slice(i, i + batchSize)
						const promises = batch.map(async (patient) => {
							try {
								const archiveRes = await getDoctorPatientsByIdArchiveApi({ id: patient.id })
								return { id: patient.id, archive: archiveRes }
							} catch (err) {
								console.warn('档案获取失败', patient.id, err)
								return { id: patient.id, archive: null }
							}
						})
						const batchResult = await Promise.all(promises)
						batchResult.forEach(r => {
							const target = nextList.find(p => p.id === r.id)
							if (target) target.archive = r.archive
							this.fetchedArchiveIds.add(r.id)
						})
					}
				}

				// PSQI 睡眠：单条捕获，超时兜底，防止一条卡死全部
				if (needFetchPsqi.length > 0) {
					const batchSize = 5
					for (let i = 0; i < needFetchPsqi.length; i += batchSize) {
						const batch = needFetchPsqi.slice(i, i + batchSize)
						const promises = batch.map(async (patient) => {
							try {
								const sleepInfo = await Promise.race([
									this.fetchLatestSleepByPatientId(patient.id),
									new Promise((_, reject) => setTimeout(() => reject('psqi timeout'), 5000))
								])
								return { id: patient.id, sleepInfo }
							} catch (err) {
								console.warn('PSQI 获取失败/超时', patient.id, err)
								return { id: patient.id, sleepInfo: null }
							}
						})
						const batchResult = await Promise.all(promises)
						batchResult.forEach(r => {
							const target = nextList.find(p => p.id === r.id)
							if (target) target.sleepInfo = r.sleepInfo
							this.fetchedPsqiIds.add(r.id)
						})
					}
				}

				this.patientList = this.page === 1 ? nextList : this.patientList.concat(nextList)
				this.total = pageData.total;
				this.hasMore = nextList.length > 0 && this.patientList.length < this.total
			} catch (error) {
				console.error('loadPatients 顶层异常：', error)
				if (this.page > 1) this.page -= 1
				this.hasMore = false
				uni.showToast({
					title: '患者列表加载失败',
					icon: 'none'
				})
			} finally {
				// 无论成功失败、0条、超时，一定会关闭 loading
				this.listLoading = false
				this.refreshing = false
				uni.stopPullDownRefresh()
			}
		},
		buildQuery() {
			return {
				keyword: this.keyword.trim(),
				departmentId: this.departmentId || '',
				from: this.from || '',
				to: this.to || '',
				sort: this.sort || 'desc',
				page: this.page,
				pageSize: this.pageSize
			}
		},
		normalizePageResult(result) {
			const data = result || {}
			if (Array.isArray(data)) return {
				list: data,
				total: data.length
			}
			const list = this.extractList(data)
			let total = this.toNumber(
				data.total !== undefined ? data.total :
					data.totalCount !== undefined ? data.totalCount :
						data.count !== undefined ? data.count :
							data.pagination && data.pagination.total
			)
			if (!total && list.length) {
				const pageSize = Math.max(
					this.toNumber(data.pageSize || (data.pagination && data.pagination.pageSize)),
					this.pageSize
				)
				const currentPage = Math.max(
					this.toNumber(data.page || (data.pagination && data.pagination.page) || this.page),
					1
				)
				total = list.length < pageSize ?
					(currentPage - 1) * pageSize + list.length :
					currentPage * pageSize + 1
			}
			return {
				list,
				total
			}
		},
		extractList(data) {
			if (Array.isArray(data)) return data
			if (!data) return []
			const keys = ['list', 'records', 'rows', 'items', 'patients', 'data', 'content']
			for (let i = 0; i < keys.length; i += 1) {
				if (Array.isArray(data[keys[i]])) return data[keys[i]]
			}
			if (data.page && Array.isArray(data.page.list)) return data.page.list
			return []
		},
		normalizePatient(item, index) {
			const source = item || {}
			const gender = source.gender || source.sex || source.genderText || ''
			const genderText = gender === 'MALE' || gender === 1 || gender === '男' ?
				'男' :
				gender === 'FEMALE' || gender === 2 || gender === '女' ?
					'女' :
					gender
			const age = this.toNumber(source.age)
			const name = source.name || source.patientName || source.nickname || `患者${index + 1}`
			return Object.assign({}, source, {
				id: source.id || source.patientId || source.userId || '',
				name,
				avatarText: name.charAt(0),
				avatar: source.avatar || source.avatarUrl || source.headImg || '',
				genderText,
				age,
				ageText: age ? `${age}岁` : '',
				departmentName: source.departmentName || source.deptName || source.department || '',
				inpatientNo: source.inpatientNo || source.hospitalNo || source.admissionNo || source
					.patientNo || '',
				surgeryType: source.surgeryType || source.surgeryName || source.operationType || source
					.operationName || '',
				surgeryDate: this.formatDate(source.surgeryDate || source.surgeryTime || source.operationDate),
				diagnosis: source.diagnosis || source.diagnosisName || source.mainDiagnosis || '',
				archive: null,
				sleepInfo: null
			})
		},
		resetAndLoad() {
			this.loadPatients(true)
		},
		onSearchInput() {
			this.clearSearchTimer()
			this.searchTimer = setTimeout(() => {
				this.resetAndLoad()
			}, 350)
		},
		clearKeyword() {
			this.keyword = ''
			this.resetAndLoad()
		},
		clearSearchTimer() {
			if (this.searchTimer) {
				clearTimeout(this.searchTimer)
				this.searchTimer = null
			}
		},
		onSortChange(e) {
			this.sortIndex = Number(e.detail.value)
			this.sort = this.sortIndex === 0 ? 'desc' : 'asc'
			this.resetAndLoad()
		},
		onDepartmentChange(e) {
			this.departmentIndex = Number(e.detail.value)
			const department = this.departmentList[this.departmentIndex] || {}
			this.departmentId = department.id || ''
			this.resetAndLoad()
		},
		selectQuickDate(value) {
			if (value === 'custom') {
				this.openCustomDatePopup()
				return
			}
			this.timeType = value
			const range = this.getQuickDateRange(value)
			this.from = range.from
			this.to = range.to
			this.resetAndLoad()
		},
		openCustomDatePopup() {
			this.customFrom = this.from || this.getMonthStartDate()
			this.customTo = this.to || this.today
			this.customDateVisible = true
		},
		closeCustomDatePopup() {
			this.customDateVisible = false
		},
		onCustomFromChange(e) {
			this.customFrom = e.detail.value
			if (this.customTo && this.customFrom > this.customTo) {
				this.customTo = this.customFrom
			}
		},
		onCustomToChange(e) {
			this.customTo = e.detail.value
			if (this.customFrom && this.customTo < this.customFrom) {
				this.customFrom = this.customTo
			}
		},
		confirmCustomDate() {
			if (!this.customFrom || !this.customTo) {
				uni.showToast({
					title: '请选择完整日期范围',
					icon: 'none'
				})
				return
			}
			if (this.customFrom > this.customTo) {
				uni.showToast({
					title: '起始日期不能晚于截止日期',
					icon: 'none'
				})
				return
			}
			this.timeType = 'custom'
			this.from = this.customFrom
			this.to = this.customTo
			this.customDateVisible = false
			this.resetAndLoad()
		},
		getQuickDateRange(value) {
			if (value === 'all') return {
				from: '',
				to: ''
			}
			const days = value === '7d' ? 7 : 30
			const start = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000)
			return {
				from: this.formatDate(start),
				to: this.formatDate(new Date())
			}
		},
		handlePatientRefresh() {
			this.refreshing = true
			this.page = 1
			this.loadPatients(true)
		},
		loadMorePatients() {
			if (this.listLoading || !this.hasMore || this.messagePopupVisible) return
			this.page += 1
			this.loadPatients(false)
		},
		showMessage(patient) {
			const item = patient || {}
			this.activePatientId = item.id || item.patientId || ''
			if (!this.activePatientId) {
				uni.showToast({
					title: '患者ID缺失，无法查看沟通记录',
					icon: 'none'
				})
				return
			}
			this.messagePopupVisible = true
		},
		closeMessagePopup() {
			this.messagePopupVisible = false
			this.activePatientId = ''
		},
		toNumber(value) {
			const number = Number(value)
			return Number.isFinite(number) ? number : 0
		},
		formatDate(value) {
			if (!value) return ''
			if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
			const date = new Date(value)
			if (Number.isNaN(date.getTime())) return String(value).slice(0, 10)
			const year = date.getFullYear()
			const month = String(date.getMonth() + 1).padStart(2, '0')
			const day = String(date.getDate()).padStart(2, '0')
			return `${year}-${month}-${day}`
		},
		getMonthStartDate() {
			const date = new Date()
			return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
		},
		formatDateDisplay(value) {
			return value ? value.replace(/-/g, '/') : ''
		},
		routeTo(patientId) {
			uni.navigateTo({
				url: `/packageBusiness/pages/index/myHealthRecord?id=${patientId}`
			})
		}
	}
}

</script>
<style scoped>
.page-doctor-index {
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #f5f7fb;
	overflow: hidden;
}

.top-panel {
	flex-shrink: 0;
	padding: calc(20rpx + env(safe-area-inset-top)) 24rpx 18rpx;
	background: #f5f7fb;
	box-sizing: border-box;
}

.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 18rpx;
}

.header-info {
	flex: 1;
	min-width: 0;
}

.title-wrap {
	/* display: flex;
	align-items: center;
	gap: 12rpx; */
}

/* .icon-doc {
	width: 36rpx;
	height: 36rpx;
	border-radius: 8rpx;
	background: #2563eb;
} */

.title {
	font-size: 38rpx;
	font-weight: 700;
	color: #172033;
}

.sub-title {
	margin-top: 8rpx;
	font-size: 24rpx;
	color: #909399;
	padding-left: 0;
}

.patient-count {
	/* width: 104rpx;
  height: 82rpx; */
	padding: 20rpx;
	border-radius: 18rpx;
	background: #eaf2ff;
	/* display: flex;
  flex-direction: column; */
	/* align-items: center;
  justify-content: center;
  flex-shrink: 0; */
	margin-bottom: 20rpx;

}

.count-num {
	font-size: 32rpx;
	line-height: 36rpx;
	font-weight: 700;
	color: #2563eb;
	margin: 0 10rpx;
}

.count-label {
	margin-top: 2rpx;
	font-size: 20rpx;
	color: #2563eb;
}

.search-wrap {
	height: 76rpx;
	display: flex;
	align-items: center;
	background: #fff;
	border-radius: 10rpx;
	padding: 0 24rpx;
	margin-bottom: 16rpx;
	box-sizing: border-box;
}

.search-input {
	flex: 1;
	height: 76rpx;
	margin: 0 12rpx;
	font-size: 27rpx;
	color: #172033;
}

.search-placeholder {
	color: #98a2b3;
}

.search-clear {
	width: 44rpx;
	height: 44rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.filter-row {
	display: flex;
	gap: 16rpx;
	margin-bottom: 14rpx;
}

.filter-item {
	flex: 1;
	min-width: 0;
	height: 64rpx;
	background: #fff;
	border-radius: 10rpx;
	display: flex;
	align-items: center;
	justify-content: start;
	padding: 0 14rpx;
	box-sizing: border-box;
}

.filter-text {
	max-width: 210rpx;
	margin: 0 6rpx;
	font-size: 24rpx;
	color: #344054;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.date-row {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.quick-date-list {
	display: flex;
	flex: 1;
	gap: 10rpx;
}

.time-tab-item {
	flex: 1;
	height: 52rpx;
	line-height: 52rpx;
	text-align: center;
	background: #fff;
	border-radius: 10rpx;
	font-size: 23rpx;
	color: #667085;
	box-sizing: border-box;
}

.time-tab-item.active {
	background: #2563eb;
	color: #fff;
}

.patient-scroll {
	flex: 1;
	/* min-height: 0; */
	padding: 0 24rpx 180rpx;
	box-sizing: border-box;
}

.custom-date-modal {
	width: 650rpx;
	padding: 40rpx 30rpx;
	background: #fff;
	border-radius: 32rpx;
	box-sizing: border-box;
}

.custom-date-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 38rpx;
}

.custom-date-title {
	font-size: 30rpx;
	line-height: 44rpx;
	font-weight: 700;
	color: #111827;
}

.custom-date-close {
	width: 56rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.custom-date-field {
	margin-bottom: 28rpx;
}

.custom-date-label {
	display: block;
	margin-bottom: 12rpx;
	font-size: 24rpx;
	line-height: 36rpx;
	/* font-weight: 600; */
	color: #667085;
}

.custom-date-input {
	height: 80rpx;
	padding: 0 30rpx;
	border-radius: 20rpx;
	background: #f8fafc;
	border: 1rpx solid #e5e7eb;
	display: flex;
	align-items: center;
	justify-content: space-between;
	box-sizing: border-box;
	font-size: 24rpx;
	color: #111827;
}

.custom-date-actions {
	display: flex;
	gap: 24rpx;
	margin-top: 44rpx;
}

.custom-date-cancel,
.custom-date-confirm {
	flex: 1;
	height: 80rpx;
	line-height: 80rpx;
	border-radius: 20rpx;
	text-align: center;
	font-size: 28rpx;
	font-weight: 600;
	box-sizing: border-box;
}

.custom-date-cancel {
	color: #4b5563;
	background: #fff;
	border: 1rpx solid #e5e7eb;
}

.custom-date-confirm {
	color: #fff;
	background: #2563eb;
	box-shadow: 0 10rpx 22rpx rgba(37, 99, 235, 0.18);
}

.list-tip {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 4rpx 4rpx 16rpx;
	font-size: 23rpx;
	color: #98a2b3;
}

.list-tip .right {
	color: #b0b8c8;
}

.state-card {
	margin-top: 40rpx;
	padding: 60rpx 30rpx;
	background: #fff;
	border-radius: 18rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	color: #667085;
	font-size: 26rpx;
}

.empty-title {
	margin-top: 20rpx;
	font-size: 30rpx;
	color: #344054;
}

.empty-desc {
	margin-top: 10rpx;
	font-size: 24rpx;
	color: #98a2b3;
}

.patient-item {
	background: #fff;
	border-radius: 18rpx;
	padding: 24rpx;
	display: flex;
	flex-direction: column;
	margin-bottom: 18rpx;
	box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.04);
}

.patient-card-head {
	display: flex;
	align-items: center;
}

.left-avatar {
	width: 84rpx;
	height: 84rpx;
	border-radius: 50%;
	background: linear-gradient(135deg, #eaf2ff, #dfeaff);
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	flex-shrink: 0;
}

.avatar-img {
	width: 84rpx;
	height: 84rpx;
}

.avatar-text {
	font-size: 34rpx;
	color: #2563eb;
	font-weight: 600;
}

.patient-base {
	flex: 1;
	min-width: 0;
	margin-left: 18rpx;
}

.name-row {
	display: flex;
	align-items: center;
	gap: 10rpx;
}

.name {
	max-width: 220rpx;
	font-size: 31rpx;
	font-weight: 700;
	color: #172033;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.gender {
	font-size: 22rpx;
	color: #667085;
}

.age {
	font-size: 22rpx;
	color: #667085;
}

.patient-meta {
	margin-top: 8rpx;
	display: flex;
	align-items: center;
	gap: 14rpx;
	font-size: 22rpx;
	color: #98a2b3;
	overflow: hidden;
	white-space: nowrap;
}

.btn-chat {
	flex-shrink: 0;
	margin-left: 12rpx;
	height: 56rpx;
	line-height: 56rpx;
	padding: 0 18rpx;
	font-size: 18rpx;
	color: #fff;
	background: #2563eb;
	border-radius: 10rpx;
	border: 0;
}

.btn-chat::after {
	border: 0;
}

.surgery-name {
	margin-top: 18rpx;
	font-size: 27rpx;
	color: #344054;
	line-height: 1.5;
}

.diagnosis {
	margin-top: 8rpx;
	font-size: 24rpx;
	color: #667085;
	line-height: 1.5;
}

.card-footer {
	margin-top: 18rpx;
	padding-top: 18rpx;
	border-top: 1rpx solid #edf1f7;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.time-row {
	display: flex;
	align-items: center;
	gap: 8rpx;
	min-width: 0;
	font-size: 23rpx;
	color: #666;
	white-space: nowrap;
}

.btn-archive {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	gap: 4rpx;
	font-size: 23rpx;
	color: #2563eb;
}

.filter-row uni-picker {
	flex: 1;
}

.msg-pop ::v-deep .u-popup__content {
	border-radius: 30rpx 30rpx 0 0 !important;
}

.msg-popup-wrap {
	background: #fff;
	/* border-radius: 24rpx; */
	overflow: hidden;
	display: flex;
	flex-direction: column;
	border-radius: 30rpx 30rpx 0 0;
}

.popup-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	padding: 32rpx;
	padding-bottom: 20rpx;
}

.header-left {
	display: flex;
	gap: 16rpx;
}

.popup-header .main-title {
	font-size: 30rpx;

	font-weight: 600;
	color: #222;
}

.popup-sub-title {
	font-size: 22rpx;
	color: #909399;
	margin-top: 12rpx;
	text-align: left;
}



.msg-item {
	background-color: #f8f8f8;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;
}

.item-warning {
	background-color: #fff9e6;
	border: 1rpx solid #ffe6a0;
}

.item-top {
	display: flex;
	justify-content: space-between;
	margin-bottom: 12rpx;
}

.sender {
	font-size: 30rpx;
	font-weight: 500;
}

.time {
	font-size: 24rpx;
	color: #999;
}

.item-content {
	font-size: 28rpx;
	line-height: 1.6;
	color: #333;
	margin-bottom: 20rpx;
}

.item-bottom {
	display: flex;
	justify-content: flex-end;
	align-items: center;
}

.tag {
	font-size: 24rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
	background: #eee;
	color: #666;
}

.tag-warn {
	background: #ffd266;
	color: #994b00;
}

.popup-footer {
	padding: 20rpx 30rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.popup-footer .tip-text {
	font-size: 24rpx;
	color: #888;
	margin-bottom: 24rpx;
	text-align: left
}

.note-btn {
	color: #155DFC;
	font-size: 20rpx;
	background-color: #fff;
	border-radius: 10rpx;
	padding: 10rpx 20rpx;
	border: 1px solid #155DFC;
}

.empty-wrap {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 60rpx 0;

}

.empty-text {
	margin-top: 16rpx;
	color: #999;
	font-size: 28rpx;
}

.sender-wrapper {
	display: flex;
	justify-content: flex-start;
	gap: 10rpx
}

.status-card {
	background: #f0fcf4;
	border-radius: 10rpx;
	padding: 20rpx;
	margin-top: 20rpx;
}

.card-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.title {
	font-size: 24rpx;
	font-weight: bold;
	color: #0f9d58;
}

.time {
	font-size: 22rpx;
	/* color: #0f9d58; */
}

.grid-row {
	display: flex;
	gap: 20rpx;
	margin-bottom: 20rpx;
}

.grid-row:last-child {
	margin-bottom: 0;
}

.item {
	flex: 1;
	background: #fff;
	border-radius: 5px;
	padding: 10rpx 20rpx;
	display: flex;
	gap: 20rpx;
	justify-content: flex-start;
	align-items: center;
}

.label {
	font-size: 22rpx;
	color: #999;
	/* margin-bottom: 12rpx; */
}

.value {
	font-size: 24rpx;
	font-weight: bold;
	color: #111;
}

.page-doctor-index {
	display: flex;
	flex-direction: column;
	/* 备选：如果 100vh 不准，改用 page 占满：height: 100%; 同时 pages 页面禁止默认滚动 */
	height: 100vh;
	overflow: hidden;
	box-sizing: border-box;
}

.top-panel {
	flex-shrink: 0;
}

.patient-scroll {
	flex: 1;
	height: 0;

	box-sizing: border-box;
	height: calc(100vh - 450rpx - var(--status-bar-height));
}

/* my-tabbar {
  flex-shrink: 0;
} */


.popup-header {
	padding: 32rpx 32rpx 16rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.header-left {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.main-title {
	font-size: 32rpx;
	font-weight: 500;
	color: #222;
}

.popup-sub-title {
	font-size: 24rpx;
	color: #888;
	margin-top: 4rpx;
}

.msg-list {
	flex: 1;

	box-sizing: border-box;
	padding: 0 30rpx;
	/* width: calc(100% - 60rpx); */
	flex: 1;
	max-height: 70vh;
}

.msg-item {
	border: 1rpx solid #eee;
	border-radius: 16rpx;
	padding: 28rpx;
	margin-bottom: 24rpx;
	background: #fff;
}

.item-focus {
	border-color: #ffb84d;
	background-color: #fffbf0;
}

.item-replied {
	background-color: #f7f7f7;
}

.item-head {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
	margin-bottom: 16rpx;
}

.head-left {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
}

.item-title {
	font-size: 28rpx;
	font-weight: 500;
	color: #222;
	flex: 1;
	padding-right: 16rpx;
}

.tag-group {
	display: flex;
	gap: 8rpx;
	flex-shrink: 0;
}

.sender-time {
	display: flex;
	align-items: center;
	gap: 16rpx;
	font-size: 24rpx;
	color: #888;
}

.item-question {
	font-size: 28rpx;
	color: #333;
	line-height: 1.6;
	margin-bottom: 16rpx;
}

.supplement-block {
	background-color: #fff9e6;
	border-radius: 12rpx;
	padding: 20rpx;
	margin-bottom: 16rpx;
}

.supplement-label {
	color: #b45309;
	font-weight: 500;
	font-size: 26rpx;
	margin-bottom: 8rpx;
}

.supplement-text {
	font-size: 28rpx;
	color: #555;
}

.collapse-wrap {
	margin: 16rpx 0;
	background: #f8f9fa;
	border-radius: 10rpx;
	padding: 20rpx;
}

.collapse-title {
	display: flex;
	align-items: center;
	gap: 8rpx;
	font-size: 26rpx;
	color: #444;
}

.collapse-content {
	/* margin-top: 12rpx; */
	padding: 16rpx;

}

.row-item {
	font-size: 26rpx;
	color: #444;
	line-height: 1.6;
	margin-bottom: 8rpx;
}

.row-item .label {
	color: #777;
}

.attach-wrap {
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
	margin-bottom: 16rpx;
}

.file-item {
	display: flex;
	align-items: center;
	gap: 6rpx;
	padding: 8rpx 12rpx;
	background: #edf4ff;
	border-radius: 8rpx;
}

.file-name {
	font-size: 26rpx;
	color: #2979ff;
}

.replied-block {
	background: #f0fdf4;
	border-radius: 12rpx;
	padding: 20rpx;
	margin-bottom: 16rpx;
}

.replied-label {
	color: #166534;
	font-weight: 500;
	font-size: 26rpx;
	margin-bottom: 8rpx;
}

.replied-text {
	font-size: 28rpx;
	color: #333;
}

.reply-area {
	margin-top: 8rpx;
}

.reply-input {
	width: 100%;
	min-height: 160rpx;
	border: 1rpx solid #ddd;
	border-radius: 12rpx;
	padding: 20rpx;
	font-size: 28rpx;
	box-sizing: border-box;
}

.submit-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 20rpx;
	gap: 16rpx;
}

.tip-small {
	flex: 1;
	font-size: 24rpx;
	color: #777;
	word-break: break-all;
}

.empty-wrap {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 80rpx 0;
}

.empty-text {
	font-size: 28rpx;
	color: #aaa;
	margin-top: 16rpx;
}



.yellow-wrapper {
	color: #97471e;
	background: #fffdf3;
	padding: 20rpx;
	font-size: 24rpx;
	border-radius: 20rpx;
	border: 1px solid #f5eab3;

}

.yellow-wrapper .yellow-label {
	font-weight: bold;
	margin-bottom: 10rpx;
}
</style>
