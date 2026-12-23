<template>
	<view class="caregiver-page">
		<!-- 改动位置：顶部通知提示条 -->
		<!-- <view class="notice-bar">
			<view class="notice-icon">
				<u-icon name="bell-fill" color="#2563ff" size="18"></u-icon>
			</view>
			<text class="notice-text">{{ noticeText }}</text>
			<text class="notice-link" @click="switchTab(2)">去处理</text>
		</view> -->

		<view v-if="pageLoading" class="state-block">
			<u-loading-icon mode="circle" color="#2563ff" size="30"></u-loading-icon>
			<text class="state-text">工作台加载中...</text>
		</view>

		<template v-else>
			<!-- 改动位置：4个统计卡片，数字来自 getEscortStatsApi / getEscortProfileStatsApi -->

			<view class="stat-row">
				<view class="stat-item" v-for="(stat, statIndex) in statCards" :key="stat.key">
					<view class="num">{{ stat.value }}</view>
					<view class="label">{{ stat.label }}</view>
				</view>
			</view>
			<!-- <view class="stats-grid">
				<view
					v-for="(item, statIndex) in statCards"
					:key="item.key"
					class="stat-card"
					@click="switchTab(item.tabIndex)"
				>
					<view class="stat-icon" :style="{ backgroundColor: item.bgColor }">
						<u-icon :name="item.icon" :color="item.color" size="23"></u-icon>
					</view>
					<view class="stat-info">
						<view class="stat-number">{{ item.value }}</view>
						<view class="stat-label">{{ item.label }}</view>
					</view>
				</view>
			</view> -->

			<!-- 改动位置：蓝色陪诊服务日历入口，排班数据来自 getEscortSchedulesApi -->
			<!-- <view class="calendar-card" @click="goCalendar">
				<view class="calendar-left">
					<view class="calendar-icon">
						<u-icon name="calendar-fill" color="#ffffff" size="25"></u-icon>
					</view>
					<view class="calendar-text">

						<view class="calendar-title">陪诊服务日历</view>
						<view class="calendar-desc">查看今日与未来排班动线</view>
						<view class="calendar-sub">本月排班 {{ scheduleCount }} 项 · 累计服务 {{ profileStats.totalCount || 0 }}
							人</view>

					</view>

				</view>
				<u-icon name="arrow-right" color="#ffffff" size="19"></u-icon>
			</view> -->

			<view class="service-card" v-if="hasActiveBook">
				<!-- 右上角状态标签 -->
				<view class="status-tag">
					{{ bookingStatusText }}
				</view>

				<!-- 头部图标 + 标题 -->
				<view class="card-head">
					<view class="bell-icon">
						<text class="custom-icon custom-icon-stop_ringing" style="font-size:40rpx;color:#fff;"></text>
					</view>
					<view class="head-text">
						<view class="tip-text">下一项服务</view>
						<view class="title">{{ serviceTitle }}</view>
						<view class="time-text">{{ serviceTimeText }}</view>
					</view>
				</view>

				<!-- 地点+任务块 -->
				<view class="info-block">
					<view class="info-row">
						<u-icon name="map" color="#fff" size="25rpx"></u-icon>
						<text>{{ serviceLocationText }}</text>
					</view>
					<view class="info-row">
						<text class="custom-icon custom-icon-briefcase-l" style="font-size:25rpx;color:#fff;"></text>
						<text>{{ activeBookPrecautions }}</text>
					</view>
				</view>

				<!-- 底部按钮区 -->
				<view class="card-footer">
					<view class="btn-detail" @click="openOrderDetailPopup(bookingId)">
						<text>查看服务详情</text>
						<u-icon name="arrow-right" color="#2852ed" size="25rpx"></u-icon>
					</view>
					<view class="btn-calendar" @click="goCalendar">
						<text class="custom-icon custom-icon-calendar1" style="font-size:25rpx;color:#fff;"></text>
						<text>服务日历</text>
					</view>
				</view>
			</view>



			<!-- 改动位置：用户列表 / 待服务 / 待接单 / 已服务 tab -->
			<view class="tab-bar">
				<view v-for="(tab, index) in tabList" :key="tab.key" class="tab-item"
					:class="{ active: currentTab === index }" @click="switchTab(index)">
					<text>{{ tab.label }}</text>
					<text class="tab-count">({{ tab.count }})</text>
				</view>
			</view>

			<!-- 用户列表，数据来自 getEscortUsersApi -->
			<view v-if="currentTab === 0" class="list-panel">
				<view v-if="usersLoading" class="state-block compact">
					<u-loading-icon mode="circle" color="#2563ff" size="26"></u-loading-icon>
					<text class="state-text">用户列表加载中...</text>
				</view>

				<view v-else-if="users.length === 0" class="empty-block">
					<u-icon name="account" color="#b7c0d4" size="42"></u-icon>
					<text class="empty-text">暂无可服务用户</text>
					<u-button type="primary" size="mini" shape="circle" text="重新加载" @click="loadUsers"></u-button>
				</view>

				<view v-else v-for="(user, userIndex) in users" :key="user.rowKey" class="user-card"
					@click="openChat(user)">
					<view class="user-card-flex">
						<view class="user-avatar-wrapper">
							<view class="user-avatar">
								<image v-if="user.avatar" class="avatar-img" :src="user.avatar" mode="aspectFill">
								</image>
								<u-icon v-else name="account-fill" color="#2563ff" size="35"></u-icon>

							</view>
							<view v-if="user.unreadCount > 0" class="unread-badge">
								{{ user.unreadCount > 99 ? '99+' : user.unreadCount }}
							</view>
						</view>


						<view class="user-main">
							<view class="user-title-row">
								<view class="u-flex align-center">
									<text class="user-name">{{ user.name }}</text>
									<text class="user-age">{{ user.ageText }}/{{ user.genderText }}</text>
									<!-- <u-tag v-if="user.genderText" :text="user.genderText" type="primary" size="mini"
										plain></u-tag> -->
									<u-tag v-if="user.tagText" :text="user.tagText" :type="user.tagType" size="mini"
										plain></u-tag>
								</view>
								<view class="last-time">
									<u-icon name="clock" color="#8b95a9" size="14"></u-icon>
									<text>{{ user.lastMsgAtText }}</text>
								</view>


							</view>
							<view class="meta-row">
								<u-icon name="order" color="#96a0b5" size="14"></u-icon>
								<text class="meta-text">住院号：{{ user.inpatientNo }}</text>
							</view>
							<view class="meta-row">
								<u-icon name="map" color="#96a0b5" size="14"></u-icon>
								<text class="meta-text hospital">{{ user.hospital }}</text>
							</view>
							<!-- <view class="message-row">
								<u-icon name="chat" color="#96a0b5" size="14"></u-icon>
								<text class="message-text">{{ user.lastMessage }}</text>
							
							</view> -->
						</view>
					</view>
					<view class="row-message">
						<view>
							健康管理群
						</view>
						<view class="u-flex" @click="openChat(user)">
							<text>进入群聊</text>
							<u-icon name="arrow-right" color="#2563ff" size="14"></u-icon>
						</view>
					</view>
				</view>
			</view>

			<!-- 改动位置：待服务 / 待接单 / 已服务订单分页列表 -->
			<view v-else class="list-panel">
				<view v-if="listLoading && orders.length === 0" class="state-block compact">
					<u-loading-icon mode="circle" color="#2563ff" size="26"></u-loading-icon>
					<text class="state-text">订单列表加载中...</text>
				</view>

				<view v-else-if="orders.length === 0" class="empty-block">
					<u-icon name="file-text" color="#b7c0d4" size="42"></u-icon>
					<text class="empty-text">{{ activeTab.emptyText }}</text>
					<u-button type="primary" size="mini" shape="circle" text="重新加载"
						@click="loadOrders(true)"></u-button>
				</view>

				<view v-else>
					<view v-for="(order, orderIndex) in orders" :key="order.rowKey" class="order-card">
						<view class="order-header">
							<view class="order-avatar">
								<u-icon name="account-fill" color="#2563ff" size="35"></u-icon>
							</view>
							<view class="order-main">
								<view class="order-title-row">
									<text class="order-name">{{ order.patientName }}</text>
									<text class="order-age">{{ order.ageText }}</text>
									<u-tag :text="statusTextMap[order.status] || order.status"
										:type="statusTypeMap[order.status] || 'info'" size="mini"></u-tag>
								</view>
								<view class="service-time">
									<u-icon name="clock" color="#2563ff" size="14"></u-icon>
									<text>{{ order.serviceTime }}</text>
								</view>
							</view>



							<view class="action-row">

								<u-button
									v-if="order.status === 'CONFIRMED' || order.status === 'IN_SERVICE' || order.status === 'COMPLETED'"
									type="primary" size="small" text="用户资料" :loading="actionLoading"
									@click="openPatientArchive(order)"></u-button>
								<!-- @click="openOrderDetail(order)" -->
								<u-button v-if="order.status === 'WAIT_ACCEPT'" type="warning" size="small" text="接单"
									:loading="actionLoading" @click="acceptOrder(order)"></u-button>

								<u-button v-if="order.status === 'CONFIRMED'" type="primary" size="small" text="开始服务"
									:loading="actionLoading" @click="startOrder(order)"></u-button>

								<!-- IN_SERVICE 继续服务，绿色 type="success" -->
								<u-button v-if="order.status === 'IN_SERVICE'" type="success" size="small" text="继续服务"
									:loading="actionLoading" @click="routeTo(order)"></u-button>


							</view>
						</view>



						<view class="order-info-row">
							<u-icon name="phone" color="#96a0b5" size="15"></u-icon>
							<text class="order-info-text">{{ order.phone }}</text>
						</view>
						<view class="order-info-row">
							<u-icon name="map" color="#96a0b5" size="15"></u-icon>
							<text class="order-info-text">{{ order.address }}</text>
						</view>


					</view>

					<u-loadmore :status="loadmoreStatus" loadmore-text="上拉或点击加载更多" loading-text="正在加载..."
						nomore-text="没有更多了" @loadmore="loadMoreOrders"></u-loadmore>
				</view>
			</view>
		</template>

		<message-pop v-if="messagePopupVisible" role="CAREGIVER" :conversation-id="activeConversationId"
			:current-user-id="currentUser.id || currentUser.userId" :show-input="true" @close="closeChatPopup"
			@refresh="loadUsers"></message-pop>

		<!-- 改动位置：服务记录弹窗，提交 postEscortOrdersByIdServiceRecordApi -->
		<caregiver-popup :show="recordPopupVisible" mode="bottom" :round="24" :closeable="true"
			@close="closeRecordPopup">
			<view class="record-popup">
				<view class="popup-title">填写服务记录</view>
				<view class="form-label">身体恢复情况</view>
				<textarea v-model="recordForm.recoveryDescription" class="form-textarea" maxlength="1024"
					placeholder="请记录患者身体恢复情况、陪诊过程和完成情况"></textarea>



				<view class="form-label">其他情况</view>
				<view class="selector-row">
					<view v-for="(item, situationIndex) in situationOptions" :key="item.label" class="selector-item"
						:class="{ active: recordForm.otherSituation === item.value }"
						@click="recordForm.otherSituation = item.value">{{ item.label }}</view>
				</view>

				<view class="form-label">特殊情况反馈</view>
				<textarea v-model="recordForm.specialFeedback" class="form-textarea small" maxlength="1024"
					placeholder="没有特殊情况可留空"></textarea>

				<view class="form-label">任务完成情况</view>
				<view class="selector-row">
					<view v-for="(item, completeIndex) in completeOptions" :key="item.value" class="selector-item"
						:class="{ active: recordForm.taskCompleted === item.value }"
						@click="recordForm.taskCompleted = item.value">{{ item.label }}</view>
				</view>

				<view class="popup-actions">
					<u-button class="popup-btn" plain shape="circle" text="取消" @click="closeRecordPopup"></u-button>
					<u-button class="popup-btn" type="primary" shape="circle" text="提交记录" :loading="actionLoading"
						@click="submitServiceRecord"></u-button>
				</view>
			</view>
		</caregiver-popup>
		<patient-archive-pop :visible="archivePopupVisible" :order-id="activeOrderId"
			:patient-id="activeArchivePatientId" :fallback-patient="activeArchivePatient"
			@update:visible="archivePopupVisible = $event" @close="closePatientArchive" />

		<caregiver-order-detail-pop v-if="orderDetailPopupVisible" :show="orderDetailPopupVisible" mode="bottom"
			:round="24" :closeable="true" :order="currentDetailOrder" @close="closeOrderDetailPopup" />

		<myTabbar :current="0"></myTabbar>
	</view>
</template>

<script>
import {
	getEscortStatsApi,
	getEscortOrdersApi,
	getEscortOrdersByIdApi,
	putEscortOrdersByIdAcceptApi,
	putEscortOrdersByIdStartApi,
	postEscortOrdersByIdCheckinApi,
	postEscortOrdersByIdServiceRecordApi,
	getEscortSchedulesApi,
	getEscortProfileStatsApi,
	getEscortUsersApi,
	getactiveServiceApi
} from '@/api/frontApikit.js'
import CaregiverPopup from '@/components/pop/caregiver-popup.vue'
import MessagePop from '@/components/pop/messagePop.vue'
import myTabbar from '@/components/myTabbar.vue'
import PatientArchivePop from '@/components/pop/patientArchivePop.vue'
import caregiverOrderDetailPop from '@/components/pop/caregiverOrderDetailPop.vue'

export default {
	components: {
		CaregiverPopup,
		MessagePop,
		myTabbar,
		PatientArchivePop,
		caregiverOrderDetailPop
	},
	data() {
		return {
			serviceTypeMap: {
				HOSPITAL_ESCORT: '院内陪诊',
				FOLLOW_UP_ESCORT: '复诊陪诊',
				EXAM_ESCORT: '检查陪同',
				MEDICATION_PICKUP: '取药陪同',
				HOME_ASSIST: '上门协助健康管理'
			},
			bookingStatusMap: {
				WAIT_ACCEPT: '待接单',
				CONFIRMED: '已确认',
				IN_SERVICE: '服务中',
				COMPLETED: '已完成',
				CANCELLED: '已取消'
			},
			pageLoading: false,
			usersLoading: false,
			listLoading: false,
			actionLoading: false,
			messagePopupVisible: false,
			activeConversationId: '',
			currentUser: {},
			currentTab: 0,
			currentMonth: '',
			noticeText: '欢迎使用陪诊工作台',
			stats: {
				users: 0,
				pending: 0,
				waitAccept: 0,
				inService: 0,
				completed: 0
			},
			profileStats: {
				totalCount: 0,
				monthCount: 0,
				rating: '--'
			},
			users: [],
			orders: [],
			page: 1,
			pageSize: 10,
			total: 0,
			hasMore: false,
			scheduleMap: {},
			scheduleCount: 0,
			orderDetail: null,
			recordPopupVisible: false,
			currentRecordOrderId: '',
			archivePopupVisible: false,
			activeArchivePatientId: '',
			patientId: '',
			activeArchivePatient: {},
			orderPopupVisible: false,
			orderPatientId: '',
			orderPatient: {},
			orderDetailPopupVisible: false,
			currentDetailOrder: {},
			recordForm: {
				recoveryDescription: '',
				otherSituation: '',
				specialFeedback: '',
				taskCompleted: 'COMPLETED'
			},
			situationOptions: [{
				label: '无',
				value: ''
			},
			{
				label: '空巢老人',
				value: 'EMPTY_NESTER'
			},
			{
				label: '行动不便',
				value: 'MOBILITY_IMPAIRED'
			},
			{
				label: '其他',
				value: 'OTHER'
			}
			],
			completeOptions: [{
				label: '已完成',
				value: 'COMPLETED'
			},
			{
				label: '未完成',
				value: 'INCOMPLETE'
			}
			],
			statusTextMap: {
				WAIT_ACCEPT: '待接单',
				CONFIRMED: '待服务',
				IN_SERVICE: '服务中',
				COMPLETED: '已服务',
				CANCELLED: '已取消'
			},
			statusTypeMap: {
				WAIT_ACCEPT: 'warning',
				CONFIRMED: 'primary',
				IN_SERVICE: 'primary',
				COMPLETED: 'success',
				CANCELLED: 'info'
			},
			activeBook: {},
			activeOrderId: ''
		}
	},
	computed: {
		hasActiveBook() {
			return !!this.activeBook && Object.keys(this.activeBook).length > 0
		},
		bookingId() {
			return (this.activeBook.booking || {}).id
		},
		serviceTitle() {
			const patientName = (this.activeBook.patient || {}).name || '未知患者'
			const st = (this.activeBook.booking || {}).serviceType
			const serviceName = this.serviceTypeMap[st] || '未知服务'
			return `${patientName} · ${serviceName}`
		},
		bookingStatusText() {
			const status = (this.activeBook.booking && this.activeBook.booking.status) || ''
			return this.bookingStatusMap[status] || '-'
		},
		serviceTimeText() {
			// 全部用 this，并且安全兜底，不要用 ?. 可选链
			const booking = (this.activeBook || {}).booking || {}
			const dateStr = booking.serviceDate || ''
			const week = this.getWeekDay(dateStr)
			const start = booking.startTime || ''
			const end = booking.endTime || ''
			return `${dateStr} ${week} · ${start}-${end}`
		},
		serviceLocationText() {
			const activeBook = this.activeBook || {}
			const booking = activeBook.booking || {}
			const address = activeBook.serviceAddress || activeBook.serviceLocation || activeBook.address ||
				booking.serviceAddress || booking.serviceLocation || booking.address || ''
			const meetingPoint = activeBook.meetingPoint || booking.meetingPoint || ''
			return [address, meetingPoint].filter(Boolean).join(' · ') || '服务地点待确认'
		},
		activeBookPrecautions() {
			const activeBook = this.activeBook || {}
			const booking = activeBook.booking || {}
			return activeBook.precautions || booking.precautions || activeBook.remark || booking.remark || '暂无备注'
		},
		tabList() {
			const pendingCount = Number(this.stats.pending || 0) + Number(this.stats.inService || 0)
			return [{
				key: 'users',
				label: '用户列表',
				count: this.stats.users || 0,
				statuses: [],
				emptyText: '暂无可服务用户'
			},
			{
				key: 'pending',
				label: '待服务',
				count: pendingCount,
				statuses: ['CONFIRMED', 'IN_SERVICE'],
				emptyText: '暂无待服务订单'
			},
			{
				key: 'waitAccept',
				label: '待接单',
				count: this.stats.waitAccept || 0,
				statuses: ['WAIT_ACCEPT'],
				emptyText: '暂无待接单订单'
			},
			{
				key: 'completed',
				label: '已服务',
				count: this.stats.completed || 0,
				statuses: ['COMPLETED'],
				emptyText: '暂无已服务订单'
			}
			]
		},
		activeTab() {
			return this.tabList[this.currentTab] || this.tabList[0]
		},
		statCards() {
			const pendingCount = Number(this.stats.pending || 0) + Number(this.stats.inService || 0)
			return [{
				key: 'users',
				label: '用户列表',
				value: this.stats.users || 0,
				icon: 'account-fill',
				color: '#2563ff',
				bgColor: '#e9f0ff',
				tabIndex: 0
			},
			{
				key: 'pending',
				label: '待服务',
				value: pendingCount,
				icon: 'clock',
				color: '#16a34a',
				bgColor: '#eafaf0',
				tabIndex: 1
			},
			{
				key: 'waitAccept',
				label: '待接单',
				value: this.stats.waitAccept || 0,
				icon: 'order',
				color: '#f59e0b',
				bgColor: '#fff4df',
				tabIndex: 2
			},
			{
				key: 'completed',
				label: '已服务',
				value: this.stats.completed || 0,
				icon: 'checkmark-circle',
				color: '#7c3aed',
				bgColor: '#f2eaff',
				tabIndex: 3
			}
			]
		},
		loadmoreStatus() {
			if (this.listLoading) return 'loading'
			return this.hasMore ? 'loadmore' : 'nomore'
		}
	},
	onLoad() {
		this.currentUser = this.readCurrentUser()
		this.currentMonth = this.formatMonth(new Date())
		this.bootstrap();
		this.getactiveService()
	},
	onShow() {
		this.currentUser = this.readCurrentUser()
		if (this.currentMonth) this.loadStats()
	},
	onReachBottom() {
		this.loadMoreOrders()
	},
	onPullDownRefresh() {
		this.refreshAll()
	},
	methods: {
		getWeekDay(dateStr) {
			if (!dateStr) return ''
			const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
			const d = new Date(dateStr)
			if (Number.isNaN(d.getTime())) return ''
			return weekMap[d.getDay()]
		},
		openPatientArchive(item) {
			if (!item) return
			// 适配 vxe-table raw，兜底
			const row = item.raw || item
			console.log(444444, item, row)

			// patientId：给档案 profile
			const patientId = row.patientId || row.id || ''
			// orderId：陪诊预约单 id，传给子组件 orderId
			const orderId = row.id || ''

			this.activeArchivePatient = row
			this.activeArchivePatientId = patientId
			this.activeOrderId = orderId
			// 删掉 this.patientId = patientId，避免污染
			console.log('patientId:', patientId, 'orderId:', orderId)

			this.archivePopupVisible = true
		},

		closePatientArchive() {
			this.archivePopupVisible = false
			this.activeArchivePatientId = ''
			this.activeArchivePatient = {}
		},
		openOrderDetailPopup(id) {
			this.currentDetailOrder = { id: id }
			this.orderDetailPopupVisible = true
		},
		closeOrderDetailPopup() {
			this.orderDetailPopupVisible = false
			this.currentDetailOrder = null
		},
		routeTo(item) {
			console.log(item.id)
			uni.switchTab({
				url: `/pages/index/service?id=${item.id}`
			})
		},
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

		// 首次进入时并行加载工作台核心数据
		async bootstrap() {
			this.pageLoading = true
			try {
				await Promise.all([
					this.loadStats(),
					this.loadProfileStats(),
					this.loadSchedules(),
					this.loadUsers(),
					this.loadOrders(true)
				])
			} finally {
				this.pageLoading = false
				uni.stopPullDownRefresh()
			}
		},
		// 下拉刷新时重新拉取当前页面数据
		async refreshAll() {
			try {
				await Promise.all([
					this.loadStats(),
					this.loadProfileStats(),
					this.loadSchedules(),
					this.currentTab === 0 ? this.loadUsers() : this.loadOrders(true)
				])
			} finally {
				uni.stopPullDownRefresh()
			}
		},
		// 切换业务 tab 并加载对应列表
		switchTab(index) {
			if (this.currentTab === index) return
			this.currentTab = index
			if (index === 0) {
				this.loadUsers()
			} else {
				this.loadOrders(true)
			}
		},
		// 获取当前陪诊
		async getactiveService() {
			try {
				const data = await getactiveServiceApi()
				// 如果后端返回 null / 空，赋值成带默认子对象的结构
				this.activeBook = data ? {
					...data,
					patient: data.patient || {},
					booking: data.booking || {}
				} : {}
				console.log(222222222, this.activeBook)
			} catch (error) {
				this.handleError(error, '统计信息加载失败')
				this.activeBook = {}
			}
		},
		// 获取工作台统计数字
		async loadStats() {
			try {
				const data = await getEscortStatsApi() || {}
				this.stats = {
					users: this.toNumber(data.users || data.userCount || data.serviceUsers),
					pending: this.toNumber(data.pending || data.pendingCount),
					waitAccept: this.toNumber(data.waitAccept || data.waitAcceptCount),
					inService: this.toNumber(data.inService || data.inServiceCount),
					completed: this.toNumber(data.completed || data.completedCount)
				}
				this.updateNotice()
			} catch (error) {
				this.handleError(error, '统计信息加载失败')
			}
		},
		// 获取陪诊师个人服务统计
		async loadProfileStats() {
			try {
				const data = await getEscortProfileStatsApi() || {}
				this.profileStats = {
					totalCount: this.toNumber(data.totalCount || data.total || data.totalServiceCount),
					monthCount: this.toNumber(data.monthCount || data.month || data.monthServiceCount),
					rating: data.rating === undefined || data.rating === null || data.rating === '' ? '--' :
						data.rating
				}
			} catch (error) {
				this.handleError(error, '个人统计加载失败')
			}
		},
		// 获取当月排班数据并同步日历角标
		async loadSchedules() {
			try {
				const month = this.currentMonth || this.formatMonth(new Date())
				const data = await getEscortSchedulesApi({
					month
				}) || {}
				this.scheduleMap = Array.isArray(data) ? this.listToScheduleMap(data) : data
				this.scheduleCount = this.countSchedules(this.scheduleMap)
			} catch (error) {
				this.handleError(error, '排班信息加载失败')
			}
		},
		// 获取我的健康管理群会话列表
		async loadUsers() {
			this.usersLoading = true
			try {
				const data = await getEscortUsersApi()
				this.users = this.extractList(data)
					.map((item, index) => this.normalizeUser(item, index))
					.filter(item => item.name || item.conversationId)
					.sort((a, b) => new Date(b.lastMsgAt || 0).getTime() - new Date(a.lastMsgAt || 0).getTime())
			} catch (error) {
				this.handleError(error, '用户列表加载失败')
			} finally {
				this.usersLoading = false
			}
		},
		// 按当前 tab 状态分页获取订单
		async loadOrders(reset = false) {
			if (this.currentTab === 0 || this.listLoading) return
			const statuses = this.activeTab.statuses || []
			if (!statuses.length) return

			if (reset) {
				this.page = 1
				this.orders = []
				this.total = 0
				this.hasMore = false
			}

			const requestPage = reset ? 1 : this.page + 1
			this.listLoading = true
			try {
				const results = await Promise.all(statuses.map(status => {
					return getEscortOrdersApi({
						status,
						page: requestPage,
						pageSize: this.pageSize
					})
				}))
				// alert()
				console.log(1111111111, results)

				let list = []
				let total = 0
				let hasMore = false
				results.forEach((result, index) => {
					const status = statuses[index] || ''
					const pageData = result && result.list !== undefined ? result : {
						list: this.extractList(result)
					}
					const rows = (pageData.list || []).map((item, rowIndex) =>
						this.normalizeOrder(item, `${status}-${requestPage}-${rowIndex}`))
					list = list.concat(rows)
					const hasTotal = pageData.total !== undefined && pageData.total !== null
					const itemTotal = this.toNumber(hasTotal ? pageData.total : rows.length)
					total += itemTotal
					const hasNext = pageData.hasNext === true || pageData.hasMore === true
					const hasMoreByTotal = hasTotal ? requestPage * this.pageSize < itemTotal : rows.length >= this.pageSize
					if (hasNext || hasMoreByTotal) hasMore = true
				})

				list.sort((a, b) => this.compareServiceTime(a, b))
				const incomingIds = {}
				list.forEach(item => {
					incomingIds[String(item.id)] = true
				})
				const oldList = reset ? [] : this.orders.filter(item => !incomingIds[String(item.id)])
				this.orders = oldList.concat(list)
				this.total = total
				this.page = requestPage
				this.hasMore = hasMore
			} catch (error) {
				this.handleError(error, '订单列表加载失败')
				this.hasMore = true
			} finally {
				this.listLoading = false
			}
		},
		// 触底加载下一页订单
		loadMoreOrders() {
			if (this.currentTab === 0 || this.listLoading || !this.hasMore) return
			this.loadOrders(false)
		},
		// 确认后接单
		async acceptOrder(order) {
			const confirmed = await this.confirmAction(`确认接单 ${order.patientName} 的陪诊服务吗？`)
			if (!confirmed) return
			const success = await this.runOrderAction(order, putEscortOrdersByIdAcceptApi, '接单成功')
			if (success) this.switchToPendingTab()
		},
		// 确认后开始服务
		async startOrder(order) {
			const confirmed = await this.confirmAction(`确认为 ${order.patientName} 开始服务吗？`)
			if (!confirmed) return
			await this.runOrderAction(order, putEscortOrdersByIdStartApi, '服务已开始')
		},
		// 获取定位并提交到院签到
		async checkinOrder(order) {
			const confirmed = await this.confirmAction(`确认到达 ${order.address || '服务地点'} 并签到吗？`)
			if (!confirmed) return

			let location
			try {
				location = await this.getCheckinLocation()
			} catch (error) {
				uni.showToast({
					title: '未获取到签到位置，请检查定位权限',
					icon: 'none'
				})
				return
			}

			this.actionLoading = true
			try {
				await postEscortOrdersByIdCheckinApi({
					id: order.id,
					data: {
						latitude: Number(location.latitude),
						longitude: Number(location.longitude),
						address: location.address || order.address,
						photos: []
					}
				})
				uni.showToast({
					title: '签到成功',
					icon: 'success'
				})
				await this.afterOrderChanged()
			} catch (error) {
				this.handleError(error, '签到失败')
			} finally {
				this.actionLoading = false
			}
		},
		// 打开服务记录填写弹窗
		openServiceRecord(order) {
			this.currentRecordOrderId = order.id
			this.recordForm = {
				recoveryDescription: '',
				otherSituation: '',
				specialFeedback: '',
				taskCompleted: 'COMPLETED'
			}
			this.recordPopupVisible = true
		},
		// 关闭服务记录弹窗
		closeRecordPopup() {
			this.recordPopupVisible = false
		},
		// 校验并提交服务记录
		async submitServiceRecord() {
			if (!this.recordForm.recoveryDescription.trim()) {
				uni.showToast({
					title: '请填写身体恢复情况',
					icon: 'none'
				})
				return
			}
			this.actionLoading = true
			try {
				await postEscortOrdersByIdServiceRecordApi({
					id: this.currentRecordOrderId,
					data: {
						recoveryDescription: this.recordForm.recoveryDescription.trim(),
						otherSituation: this.recordForm.otherSituation || undefined,
						specialFeedback: this.recordForm.specialFeedback.trim() || undefined,
						taskCompleted: this.recordForm.taskCompleted
					}
				})
				uni.showToast({
					title: '服务记录已提交',
					icon: 'success'
				})
				this.recordPopupVisible = false
				await this.afterOrderChanged()
			} catch (error) {
				this.handleError(error, '服务记录提交失败')
			} finally {
				this.actionLoading = false
			}
		},
		// 预加载订单详情后跳转患者详情
		async openOrderDetail(order) {
			try {
				this.orderDetail = await getEscortOrdersByIdApi({
					id: order.id
				})
			} catch (error) {
				this.handleError(error, '订单详情预加载失败')
			}
			const url =
				`/packageBusiness/pages/index/patientDetail?id=${encodeURIComponent(order.id)}&orderStatus=${encodeURIComponent(order.status || '')}`
			this.$safeJump(url)
		},
		// 打开用户群聊弹窗
		openChat(user) {
			this.activeConversationId = user.conversationId || user.id || ''
			this.messagePopupVisible = true
		},
		// 关闭消息弹窗
		closeChatPopup() {
			this.messagePopupVisible = false
			this.activeConversationId = ''
		},

		// 刷新排班并进入服务日历
		async goCalendar() {
			await this.loadSchedules()
			uni.setStorageSync('escortSchedules', this.scheduleMap)
			this.$safeJump(`/packageBusiness/pages/index/calendar?month=${encodeURIComponent(this.currentMonth)}`)
		},
		// 执行接单、开始服务等通用订单操作
		async runOrderAction(order, apiFn, successText) {
			this.actionLoading = true
			try {
				await apiFn({
					id: order.id
				})
				uni.showToast({
					title: successText,
					icon: 'success'
				})
				await this.afterOrderChanged()
				return true
			} catch (error) {
				this.handleError(error, `${successText}失败`)
				return false
			} finally {
				this.actionLoading = false
			}
		},
		// 接单成功后切换到待服务 tab
		switchToPendingTab() {
			this.currentTab = 1
			this.loadOrders(true)
		},
		// 订单操作成功后刷新统计和当前列表
		async afterOrderChanged() {
			await Promise.all([
				this.loadStats(),
				this.loadProfileStats(),
				this.loadSchedules(),
				this.currentTab === 0 ? this.loadUsers() : this.loadOrders(true)
			])
		},
		// 统一封装操作确认弹窗
		confirmAction(content) {
			return new Promise(resolve => {
				uni.showModal({
					title: '操作确认',
					content,
					confirmText: '确认',
					cancelText: '取消',
					success: res => resolve(!!res.confirm),
					fail: () => resolve(false)
				})
			})
		},
		// 获取当前设备地理位置
		getCheckinLocation() {
			return new Promise((resolve, reject) => {
				uni.getLocation({
					type: 'gcj02',
					geocode: true,
					success: res => {
						const address = res.address ? [res.address.province, res.address.city, res
							.address.district, res
								.address.street, res.address.streetNum
						].filter(Boolean).join('') :
							''
						resolve({
							latitude: res.latitude,
							longitude: res.longitude,
							address
						})
					},
					fail: reject
				})
			})
		},
		// 统一处理接口异常提示，避免页面中断
		handleError(error, fallback) {
			// console.log(error)
			const rawMsg = (error && (error.message || error.errMsg))
			console.log(rawMsg)

			// 业务错误关键词：命中这些，直接展示后端原文，不追加「请稍后重试」
			// const noRetryKeywords = ['已过期', '不存在', '无权', '已取消', '已完成', '订单不可接单']
			// let toastMsg = ''

			// if (rawMsg) {


			// 	const hitSpecial = noRetryKeywords.some(k => rawMsg.includes(k))
			// 	if (hitSpecial) {
			// 		toastMsg = rawMsg
			// 	} else if (fallback) {
			// 		toastMsg = `${fallback}，请稍后重试`
			// 	} else {
			// 		toastMsg = rawMsg
			// 	}
			// } else if (fallback) {
			// 	toastMsg = `${fallback}，请稍后重试`
			// } else {
			// 	toastMsg = '请求失败'
			// }

			uni.showToast({
				title: rawMsg,
				icon: 'none',
				duration: 2200
			})
			console.warn('[caregiverIndex]', rawMsg, error)
		},


		// 根据待办数量更新顶部通知文案
		updateNotice() {
			if (this.stats.waitAccept > 0) {
				this.noticeText = `您有 ${this.stats.waitAccept} 个订单待接单，请及时处理`
			} else if (this.stats.pending + this.stats.inService > 0) {
				this.noticeText = `您有 ${this.stats.pending + this.stats.inService} 个服务待处理，请注意服务时间`
			} else {
				this.noticeText = '今日暂无紧急待办，可查看陪诊服务日历'
			}
		},
		// 兼容数组、分页对象和业务包装对象的列表提取
		extractList(data) {
			if (Array.isArray(data)) return data
			if (!data) return []
			if (Array.isArray(data.conversations)) return data.conversations
			if (Array.isArray(data.messages)) return data.messages
			if (Array.isArray(data.list)) return data.list
			if (Array.isArray(data.records)) return data.records
			if (Array.isArray(data.rows)) return data.rows
			if (Array.isArray(data.items)) return data.items
			if (Array.isArray(data.data)) return data.data
			return []
		},
		// 标准化用户会话卡片字段
		normalizeUser(raw, index = 0) {
			console.log(raw)
			const source = raw || {}
			const patient = source.patient || source.patientInfo || source.patientProfile || source.customer || source.userInfo || source.user || {}
			const data = Object.assign({}, patient, source)

			const statusMap = {
				PENDING: '未沟通',
				FOLLOWED: '已沟通',
				FOLLOW_UP: '待跟进',
				PURCHASED: '已购买'
			}
			const statusTagTypeMap = {
				PENDING: 'warning',
				FOLLOWED: 'success',
				FOLLOW_UP: 'primary',
				PURCHASED: 'success'
			}
			// 取状态，兜底
			const statusVal = data.communicateStatus
			const tagText = statusMap[statusVal]
			const tagType = statusTagTypeMap[statusVal] || 'info'
			console.log(tagText)
			const lastMessage = this.extractMessageText(
				source.lastMessage || source.latestMessage || source.lastMessageVO || source.lastMessageInfo ||
				source.recentMessage || source.message ||
				source.lastMsg || data.lastMessage || data.latestMessage || data.messageContent || data.lastMsgContent || data.remark
			)
			const lastMsgAt = this.extractMessageTime(source.lastMessage || source.latestMessage || source.lastMessageInfo) ||
				source.lastMsgAt || source.time || source.lastTime || data.lastMsgAt || data.lastMessageAt || data.lastInteractionAt || data.updateTime

			const gender = data.gender || data.sex || data.genderText || patient.gender || patient.sex || ''
			const genderText = gender === 'MALE' || gender === '男' || gender === 1 ?
				'男' :
				gender === 'FEMALE' || gender === '女' || gender === 2 ?
					'女' : gender

			const hospital = data.hospital || data.hospitalName || data.medicalInstitution || patient.hospital ||
				patient.hospitalName || '暂无医院信息'
			const department = data.department || data.deptName || patient.department || patient.deptName || ''
			const surgeryType = data.surgeryType || data.surgeryName || data.operationType || data.operationName ||
				patient.surgeryType || patient.surgeryName || ''
			const hospitalSurgery = [hospital === '暂无医院信息' ? '' : hospital, department, surgeryType].filter(Boolean).join(' · ')
			const patientId = data.patientId || patient.id || patient.patientId || data.userId || source.patientId || ''

			return {
				rowKey: `user-${patientId || source.id || source.conversationId || source.chatId || index}`,
				id: source.id || source.conversationId || source.chatId || data.id || '',
				conversationId: source.id || source.conversationId || source.chatId || '',
				patientId,
				name: data.name || data.patientName || data.nickname || source.title || source.conversationTitle || '未命名患者',
				age: this.toNumber(data.age || patient.age),
				ageText: this.toNumber(data.age || patient.age) ? `${data.age || patient.age}岁` : '年龄未填',
				gender,
				genderText,
				tagText,
				tagType,
				inpatientNo: data.inpatientNo || data.hospitalNo || data.admissionNo || data.patientNo || patient.inpatientNo || '待补充',
				hospital,
				department,
				surgeryType,
				diagnosis: data.diagnosis || data.diagnosisName || data.mainDiagnosis || patient.diagnosis || '',
				hospitalSurgery: hospitalSurgery || '多学科随诊群沟通',
				lastMessage: lastMessage || '暂无最新消息',
				unreadCount: this.toNumber(source.unread || data.unreadCount || data.unread || data.unreadNum || source.unreadMessageCount),
				avatar: data.avatar || data.avatarUrl || data.headImg || patient.avatar || patient.avatarUrl || '',
				lastMsgAt: lastMsgAt || '',
				lastMsgAtText: this.formatDateTime(lastMsgAt),
				conversationRaw: source,
				conversationData: data
			}
		},


		// 从会话最新消息对象中提取可展示文本
		extractMessageText(message) {
			if (!message) return ''
			if (typeof message === 'string') return message
			if (Array.isArray(message)) return message.map(item => this.extractMessageText(item)).filter(Boolean).join(
				' ')
			if (typeof message !== 'object') return String(message)
			return message.content || message.text || message.message || message.body || message.lastContent || message
				.summary || ''
		},
		// 从会话最新消息对象中提取发送时间
		extractMessageTime(message) {
			if (!message || typeof message !== 'object') return ''
			return message.createTime || message.sendTime || message.time || message.updateTime || message.createdAt ||
				''
		},
		// 标准化订单卡片字段
		normalizeOrder(raw, fallbackKey = 0) {
			const source = raw || {}
			const booking = source.booking || source.order || {}
			const patient = source.patient || booking.patient || {}
			const data = Object.assign({}, booking, patient, source)
			const serviceDate = data.serviceDate || data.serviceDay || data.appointmentDate || data.orderDate || data
				.date || ''
			const rawPeriod = data.period || data.servicePeriod || data.timeSlot || ''
			const period = this.formatPeriod(rawPeriod)
			const orderId = data.id || data.orderId || ''
			return {
				rowKey: `order-${orderId || fallbackKey}`,
				id: orderId,
				patientId: data.patientId || patient.id || '',
				patientName: data.patientName || data.name || data.customerName || '未命名患者',
				age: this.toNumber(data.age),
				ageText: this.toNumber(data.age) ? `${data.age}岁` : '年龄未填',
				serviceDate,
				period,
				serviceTime: this.formatServiceTime(serviceDate, period, data.serviceTime || data.appointmentTime),
				phone: this.maskPhone(data.phone || data.mobile || data.contactPhone || patient.phone || ''),
				address: data.address || data.hospitalAddress || data.hospitalName || data.serviceAddress || '暂无地址信息',
				status: data.status || data.orderStatus || 'WAIT_ACCEPT',
				raw: data
			}
		},
		// 对手机号做中间四位脱敏
		maskPhone(phone) {
			const value = String(phone || '').replace(/\s/g, '')
			if (!value) return '手机号待补充'
			if (/^1\d{10}$/.test(value)) return `${value.slice(0, 3)}****${value.slice(7)}`
			return value
		},
		// 将接口数字字段安全转换为数值
		toNumber(value) {
			const number = Number(value)
			return Number.isFinite(number) ? number : 0
		},
		// 格式化日历使用的月份
		formatMonth(date) {
			const current = date instanceof Date ? date : new Date(date)
			if (Number.isNaN(current.getTime())) return ''
			const month = String(current.getMonth() + 1).padStart(2, '0')
			return `${current.getFullYear()}-${month}`
		},
		// 格式化消息和服务时间展示
		formatDateTime(value) {
			if (!value) return ''
			const date = new Date(value)
			if (Number.isNaN(date.getTime())) return String(value)
			const month = String(date.getMonth() + 1).padStart(2, '0')
			const day = String(date.getDate()).padStart(2, '0')
			const hour = String(date.getHours()).padStart(2, '0')
			const minute = String(date.getMinutes()).padStart(2, '0')
			return `${month}-${day} ${hour}:${minute}`
		},
		// 合并服务日期、时段和具体时间
		formatServiceTime(dateText, period, timeText) {
			if (timeText) return timeText
			if (dateText && period) return `${dateText} ${period}`
			return dateText || period || '服务时间待确认'
		},
		// 转换服务时段枚举
		formatPeriod(period) {
			const map = {
				MORNING: '上午',
				AFTERNOON: '下午',
				FULLDAY: '全天'
			}
			return map[String(period || '').toUpperCase()] || period || ''
		},
		// 订单按服务时间倒序排列
		compareServiceTime(a, b) {
			const aTime = new Date(`${a.serviceDate || ''} ${a.period || ''}`.trim()).getTime()
			const bTime = new Date(`${b.serviceDate || ''} ${b.period || ''}`.trim()).getTime()
			if (Number.isNaN(aTime) || Number.isNaN(bTime)) return String(b.serviceTime).localeCompare(String(a
				.serviceTime))
			return bTime - aTime
		},
		// 将排班列表转换为按日期分组的映射
		listToScheduleMap(list) {
			return list.reduce((map, item) => {
				const date = item.date || item.serviceDate || item.day
				if (!date) return map
				if (!map[date]) map[date] = []
				map[date].push(item)
				return map
			}, {})
		},
		// 统计当前月份排班总数
		countSchedules(map) {
			return Object.keys(map || {}).reduce((count, date) => count + (Array.isArray(map[date]) ? map[date]
				.length : 0), 0)
		}
	}
}
</script>

<style scoped>
.caregiver-page {
	min-height: 100vh;
	padding: 20rpx 30rpx 150rpx;
	box-sizing: border-box;
	background: #f5f7fb;
}

.notice-bar {
	display: flex;
	align-items: center;
	height: 72rpx;
	padding: 0 22rpx;
	margin-bottom: 22rpx;
	border-radius: 18rpx;
	background: #edf4ff;
	box-sizing: border-box;
}

.notice-icon {
	width: 40rpx;
	height: 40rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background: #ffffff;
	margin-right: 12rpx;
	flex-shrink: 0;
}

.notice-text {
	flex: 1;
	font-size: 25rpx;
	color: #2e3a52;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.notice-link {
	padding-left: 16rpx;
	font-size: 24rpx;
	color: #2563ff;
	flex-shrink: 0;
}

.state-block {
	min-height: 320rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	color: #8b95a9;
}

.state-block.compact {
	min-height: 240rpx;
}

.state-text {
	margin-top: 16rpx;
	font-size: 26rpx;
}

.empty-block {
	min-height: 360rpx;
	padding: 40rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background: #ffffff;
	border-radius: 24rpx;
	box-sizing: border-box;
}

.empty-text {
	margin: 20rpx 0 24rpx;
	font-size: 27rpx;
	color: #8b95a9;
}

.stats-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 18rpx;
}

.stat-card {
	display: flex;
	align-items: center;
	padding: 26rpx 22rpx;
	background: #ffffff;
	border-radius: 22rpx;
	box-shadow: 0 8rpx 24rpx rgba(28, 45, 85, 0.04);
	box-sizing: border-box;
}

.stat-icon {
	width: 70rpx;
	height: 70rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 20rpx;
	margin-right: 18rpx;
	flex-shrink: 0;
}

.stat-info {
	flex: 1;
	min-width: 0;
}

.stat-number {
	font-size: 40rpx;
	line-height: 46rpx;
	font-weight: 700;
	color: #182338;
}

.stat-label {
	margin-top: 6rpx;
	font-size: 24rpx;
	color: #8b95a9;
}

.calendar-card {
	margin-top: 22rpx;
	padding: 28rpx 26rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-radius: 20rpx;
	background: linear-gradient(135deg, #2f73ff 0%, #1557e8 100%);
	box-shadow: 0 12rpx 28rpx rgba(37, 99, 255, 0.22);
	box-sizing: border-box;
}

.calendar-left {
	display: flex;
	align-items: center;
	min-width: 0;
}

.calendar-icon {
	width: 76rpx;
	height: 76rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 22rpx;
	background: rgba(255, 255, 255, 0.18);
	margin-right: 20rpx;
	flex-shrink: 0;
}

.calendar-text {
	flex: 1;
	min-width: 0;
}

.calendar-title {
	font-size: 31rpx;
	font-weight: 700;
	color: #ffffff;
}

.calendar-desc {
	margin-top: 8rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.82);
}

.calendar-sub {
	margin-top: 8rpx;
	font-size: 21rpx;
	color: rgba(255, 255, 255, 0.72);
}

.tab-bar {
	margin-top: 22rpx;
	padding: 8rpx;
	display: flex;
	background: #ffffff;
	border-radius: 22rpx;
	box-shadow: 0 8rpx 24rpx rgba(28, 45, 85, 0.04);
	box-sizing: border-box;
}

.tab-item {
	flex: 1;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 23rpx;
	color: #5e687c;
	border-radius: 16rpx;
	white-space: nowrap;
}

.tab-item.active {
	background: #2563ff;
	color: #ffffff;
	font-weight: 600;
}

.tab-count {
	margin-left: 2rpx;
}

.list-panel {
	margin-top: 20rpx;
}

.user-card {
	position: relative;
	margin-bottom: 18rpx;

	background: #ffffff;
	border-radius: 20rpx;
	box-shadow: 0 8rpx 24rpx rgba(28, 45, 85, 0.04);
	box-sizing: border-box;
}

.order-card {
	position: relative;
	margin-bottom: 18rpx;
	padding: 26rpx;
	background: #ffffff;
	border-radius: 20rpx;
	box-shadow: 0 8rpx 24rpx rgba(28, 45, 85, 0.04);
	box-sizing: border-box;
}

.user-avatar-wrapper {
	position: relative;
	margin-right: 20rpx;
}

.unread-badge {
	position: absolute;
	top: -10rpx;
	right: 0;
	min-width: 40rpx;
	height: 34rpx;
	padding: 0 8rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 999rpx;
	background: #ff3b30;
	color: #ffffff;
	font-size: 18rpx;
	box-sizing: border-box;
	z-index: 1;
	transform: scale(0.8);
}

.user-card-flex {
	display: flex;
	align-items: flex-start;
	overflow: hidden;
	position: relative;
	padding: 26rpx;
}

.user-avatar,
.order-avatar {
	width: 88rpx;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 24rpx;
	background: #eef4ff;
	flex-shrink: 0;
	overflow: hidden;
}

.user-avatar {
	margin-right: 20rpx;
}

.avatar-img {
	width: 100%;
	height: 100%;
}

.user-main,
.order-main {
	flex: 1 1 0;
}

.user-main {
	overflow: hidden;
	min-width: 0;

}

.user-title-row,
.order-title-row {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}

.user-name,
.order-name {
	margin-right: 12rpx;
	font-size: 31rpx;
	font-weight: 700;
	color: #182338;
	max-width: 220rpx;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.user-age,
.order-age {
	margin-right: 10rpx;
	font-size: 24rpx;
	color: #8b95a9;
}

.user-title-row ::v-deep .u-tag,
.order-title-row ::v-deep .u-tag {
	margin-right: 8rpx;
	margin-top: 4rpx;
}

.meta-row,
.message-row,
.order-info-row,
.service-time {
	display: flex;
	align-items: center;
	min-width: 0;
	margin-top: 12rpx;
}

.meta-text,
.message-text,
.order-info-text,
.service-time text {
	margin-left: 8rpx;
	font-size: 24rpx;
	color: #677085;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.message-row {
	flex-wrap: nowrap;
	width: 100%;
	max-width: 100%;
	justify-content: space-between;
	overflow: hidden;
	box-sizing: border-box;
}

.message-row ::v-deep .u-icon {
	flex-shrink: 0;
}

.message-row .message-text {
	flex: 1 1 0;
	width: 0;
	min-width: 0;
	max-width: 100%;
	margin-right: 16rpx;
	display: block;
	box-sizing: border-box;
	height: 16px;
}

.message-time {
	font-size: 21rpx;
	color: #a1aabc;
	flex-shrink: 0;
}

.order-header {
	display: flex;
	align-items: flex-start;
}

.order-avatar {
	margin-right: 20rpx;
}

.order-title-row {
	padding-right: 10rpx;
}

.service-time {
	margin-top: 14rpx;
}

.service-time text {
	color: #2563ff;
	font-weight: 500;
}

.order-header ::v-deep .u-button {
	flex-shrink: 0;
	margin-left: 12rpx;
}

.order-info-row {
	margin-top: 18rpx;
}

.order-info-text {
	flex: 1;
}

.action-row {
	display: flex;
	align-items: center;
	flex-direction: column;
	justify-content: flex-end;
	/* flex-wrap: wrap; */
	gap: 20rpx;
	/* margin-top: 22rpx; */
	/* padding-top: 20rpx; */
	/* border-top: 1rpx solid #f0f2f7; */
}

.action-row .u-button {
	width: inherit;
	/* margin-bottom: 20rpx; */
}

.record-popup {
	padding: 32rpx 28rpx calc(36rpx + env(safe-area-inset-bottom));
	background: #ffffff;
	border-radius: 24rpx 24rpx 0 0;
	box-sizing: border-box;
}

.popup-title {
	margin-bottom: 28rpx;
	text-align: center;
	font-size: 32rpx;
	font-weight: 700;
	color: #182338;
}

.form-label {
	margin: 20rpx 0 12rpx;
	font-size: 26rpx;
	font-weight: 600;
	color: #384256;
}

.form-textarea {
	width: 100%;
	height: 168rpx;
	padding: 20rpx;
	font-size: 26rpx;
	color: #263247;
	background: #f7f9fc;
	border-radius: 18rpx;
	box-sizing: border-box;
}

.form-textarea.small {
	height: 120rpx;
}

.selector-row {
	display: flex;
	flex-wrap: wrap;
	gap: 14rpx;
}

.selector-item {
	padding: 12rpx 24rpx;
	font-size: 24rpx;
	color: #5e687c;
	border: 1rpx solid #dce2ee;
	border-radius: 999rpx;
	background: #ffffff;
}

.selector-item.active {
	color: #2563ff;
	border-color: #2563ff;
	background: #eef4ff;
}

.popup-actions {
	display: flex;
	gap: 20rpx;
	margin-top: 34rpx;
}

.popup-btn {
	flex: 1;
}

.user-avatar {
	position: relative
}

.stat-row {
	display: flex;
	justify-content: space-between;
	position: relative;
	background-color: #fff;
	border-radius: 20rpx;
	padding: 30rpx 0;
}

.stat-item {
	text-align: center;
	flex: 1;
}

.stat-item .num {
	font-size: 38rpx;
	font-weight: bold;
}

.stat-item .label {
	font-size: 26rpx;
	color: #666;
	margin-top: 6rpx;
}

.last-time {
	font-size: 24rpx;
	color: #8b95a9;
	display: flex;
	align-items: center;
}

.user-title-row {
	justify-content: space-between;
}

.row-message {
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 28rpx;
	/* margin-top: 20rpx; */
	color: #2563ff;
	padding: 0 26rpx 26rpx 26rpx;
}

.row-message text {
	font-size: 28rpx;
}

.service-card {
	position: relative;
	margin: 24rpx 0;
	padding: 40rpx 32rpx 32rpx;
	border-radius: 32rpx;
	background: linear-gradient(135deg, #3377ff, #2548e8);
	color: #fff;
	overflow: hidden;
}

.status-tag {
	position: absolute;
	top: 32rpx;
	right: 32rpx;
	padding: 10rpx 20rpx;
	/* padding: 12rpx 24rpx; */
	background: rgba(255, 255, 255, 0.22);
	border-radius: 999rpx;
	font-size: 24rpx;
}

.card-head {
	display: flex;
	align-items: flex-start;
	gap: 24rpx;
}

.bell-icon {
	width: 88rpx;
	height: 88rpx;
	border-radius: 24rpx;
	background: rgba(255, 255, 255, 0.18);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 40rpx;
	flex-shrink: 0;
}

.tip-text {
	font-size: 25rpx;
	opacity: 0.9;
	margin-bottom: 12rpx;
}

.card-head .title {
	font-size: 28rpx;
	font-weight: bold;
	margin: 16rpx 0;
}

.time-text {
	font-size: 24rpx;
	opacity: 0.9;
}

.info-block {
	margin-top: 32rpx;
	padding: 20rpx 30rpx;
	border-radius: 20rpx;
	background: rgba(255, 255, 255, 0.15);
}

.info-row {
	display: flex;
	align-items: center;
	gap: 16rpx;
	font-size: 25rpx;
	line-height: 1.6;
}

.info-row+.info-row {
	margin-top: 16rpx;
}

.card-footer {
	display: flex;
	gap: 20rpx;
	margin-top: 40rpx;
}

.btn-detail {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	/* padding: 28rpx; */
	background: #fff;
	color: #2852ed;
	border-radius: 999rpx;
	font-size: 25rpx;
	font-weight: 500;
	height: 60rpx;
	line-height: 60rpx;
}

.btn-calendar {
	display: flex;
	align-items: center;
	gap: 8rpx;
	/* padding: 28rpx 32rpx; */
	background: rgba(255, 255, 255, 0.2);
	border-radius: 999rpx;
	font-size: 25rpx;
	height: 60rpx;
	line-height: 60rpx;
	padding: 0 30rpx;
}
</style>
