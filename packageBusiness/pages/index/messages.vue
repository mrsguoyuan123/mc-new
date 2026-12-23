<template>
	<view class="page-content page-message">
		<!-- <u-tabbar :value="activeTab" :placeholder="false" @change="id => activeTab = id" :fixed="true"
			activeColor="rgb(21, 93, 252)" inactiveColor="#d2d6dd" :safeAreaInsetBottom="false">
			<u-tabbar-item v-for="item in tabList" :key="item.id" :text="item.name" :icon="item.icon"
				:badge="item.badge" @click="routeTo(item.route)"></u-tabbar-item>
		</u-tabbar> -->
		<view class=" u-flex space-between align-center margin-bottom-1">
			<view>
				<view class="view-text1 font-l">
					沟通记录
				</view>
				<view class="view-text2">
					MESSAGES
				</view>
			</view>

			<view class="badge-bg  badge-blue-bg border-blue">
				术后康复专属通道
			</view>

		</view>
		<view class="margin-bottom-1">
			<u--input placeholder="搜索消息或通知" shape="circle" prefixIcon="search"
				prefixIconStyle="font-size: 22px;color: #909399"></u--input>
		</view>
		<view class="margin-bottom-1">
			<u-tabs :key="tabKey" @click="tabClick" :list="messageList" lineWidth="20" lineHeight="7"
				lineColor="#155DFC" :activeStyle="{
					color: '#303133',
					fontWeight: 'bold',
					transform: 'scale(1.05)'
				}" :inactiveStyle="{
					color: '#606266',
					transform: 'scale(1)'
				}" itemStyle="padding-left: 15px; padding-right: 15px; padding-bottom:5px;height: 34px;">
			</u-tabs>



		</view>

		<view class="msg-item radius-15 card-top bg-white card-border card-border-gray"
			v-for="(item, index) in chatHistory" :key="index" @click="routeTo(item)">
			<!-- 左侧图标 -->
			<view class="msg-icon-wrap  badge-blue-bg  mr-16" :style="{ backgroundColor: item.bgColor }"
				v-if="item.type == 'human'">
				<view class="massage-icon-left ">
					<text class="custom-icon custom-icon-Headset1 icon-bold"
						style="font-size:40rpx;color:#155DFC;"></text>
				</view>
				<!-- <text class="msg-icon">{{item.icon}}</text> -->
				<view v-if="item.showDot" class="online-dot"></view>
			</view>
			<view class="msg-icon-wrap badge-orange-bg  mr-16" :style="{ backgroundColor: item.bgColor }"
				v-else-if="item.type == 'system'">
				<view class="massage-icon-left  ">
					<text class="custom-icon custom-icon-order icon-bold" style="font-size:40rpx;color:#ff6900;"></text>
				</view>
				<!-- <text class="msg-icon">{{item.icon}}</text> -->
				<view v-if="item.showDot" class="online-dot"></view>
			</view>

			<!-- 中间主体内容 -->
			<view class="msg-content">
				<view class="msg-title-row">
					<text class="msg-title">{{ item.name }}</text>
					<text class="msg-time">{{ item.time }}</text>
				</view>

				<view class="msg-desc-row">
					<view class="msg-desc mr-16">{{ item.lastMsg }}</view>
					<u-badge numberType="limit" max="99" :value="item.unreadCount"></u-badge>
					<!-- <view  class="red-badge">{{item.unreadCount}}</view> -->
				</view>

			</view>

			<!-- 最右侧箭头，独立列，垂直居中 -->
			<u-icon name="arrow-right" class="ml-16"></u-icon>

		</view>

		<view class="list-footer" v-if="chatHistory.length && activeCategory !== 'human'">
			<text v-if="loadingMore">加载中...</text>
			<text v-else-if="notificationHasMore" @click="loadMoreNotifications">
				上拉或点击加载更多
			</text>
			<text v-else-if="systemNotificationList.length">没有更多了</text>
		</view>
		<view class="empty-tip" v-if="!loading && !chatHistory.length">暂无消息</view>

		<myTabbar :current="2"></myTabbar>
	</view>
</template>
<script>
import {
	getMeConversationsApi as fetchConversationsApi,
	postConversationsByIdReadApi, putNotificationsReadbyidApi, getNotificationsApi
} from '@/api/frontApikit.js'
import myTabbar from '@/components/myTabbar.vue'
// import { toRaw } from 'vue'
export default {
	components: {
		myTabbar
	},
	data() {

		return {
			tabKey: 0,
			totalUnread: 0,
			id: '',
			current: 0,
			tabList: [{
				id: 1,
				name: "首页",
				icon: "home",
				badge: "",
				route: "home"
			}, {
				id: 2,
				name: "健康",
				icon: "heart",
				badge: "",
				route: "healthCenter"
			}, {
				id: 3,
				name: "消息",
				icon: "chat",
				badge: "",
				route: "messages"
			}, {
				id: 4,
				name: "我的",
				icon: "account",
				badge: "",
				route: "profile"
			}],
			activeTab: 2,
			messageList: [{
				name: '全部',
				count: 0
			}, {
				name: '健康管理团队',
				type: "human",
				count: 0
			}, {
				name: '系统通知',
				type: "system",
				count: 0
			}],

			loading: false,
			activeCategory: '',
			keyword: '',
			conversationList: [],
			systemNotificationList: [],
			allMessageList: [],
			chatHistory: [],
			localReadNotificationIds: [],
			notificationPage: 1,
			notificationPageSize: 10,
			notificationTotal: 0,
			notificationHasMore: false,
			loadingMore: false,
			notificationRequestId: 0
		};
	},
	onLoad() {
		const userInfo = this.readCurrentUser()
		this.id = userInfo.userId
	},
	onShow() {
		this.loadConversations()
	},
	onPullDownRefresh() {
		this.loadConversations(false).finally(() => {
			uni.stopPullDownRefresh()
		})
	},
	onReachBottom() {
		this.loadMoreNotifications()
	},
	mounted() {
		this.$nextTick(() => {
			this.bindSearchInput(this.$children)
		})
	},
	methods: {
		readCurrentUser() {
			try {
				const raw = uni.getStorageSync('userInfo')
				if (!raw) return {}
				return typeof raw === 'string' ? JSON.parse(raw) : raw
			} catch (error) {
				console.error('读取userInfo失败', error)
				return {}
			}
		},
		// 计算全部未读总和，赋值给消息tab badge
		calcTotalUnread() {
			let total = 0
			console.log(this.allMessageList.length)
			this.allMessageList.forEach(item => {
				total += Number(item.unreadCount || 0)
			})
			this.totalUnread = total

		},

		async loadConversations(showLoading = true) {
			if (this.loading) return
			const requestId = ++this.notificationRequestId
			this.loadingMore = false
			this.loading = true
			if (showLoading) {
				uni.showLoading({
					title: '加载中...',
					mask: true
				})
			}
			try {
				const result = await fetchConversationsApi()

				const data = result || {}
				this.conversationList = this.normalizeConversations(data.conversations || [])

				let notifications = data.systemNotifications || []
				this.notificationPage = 1
				this.notificationTotal = notifications.length
				this.notificationHasMore = false
				try {
					const pageData = await this.fetchNotificationPage(1)
					notifications = pageData.rows
					this.notificationTotal = pageData.total
					this.notificationHasMore = pageData.hasMore
				} catch (error) {
					console.log('获取系统通知失败，使用会话接口返回的通知：', error)
				}
				if (requestId !== this.notificationRequestId) return
				this.systemNotificationList = this.normalizeNotifications(notifications)
				this.syncMessageSummary()
				this.tabKey += 1
			} catch (e) {
				console.log('获取消息列表失败：', e)
				this.conversationList = []
				this.systemNotificationList = []
				this.allMessageList = []
				this.chatHistory = []
				this.notificationHasMore = false
				// 清空角标
				this.tabList[2].badge = ''
				uni.showToast({
					title: (e && e.message) || '消息加载失败',
					icon: 'none'
				})
			} finally {
				this.loading = false
				if (showLoading) uni.hideLoading()
			}
		},
		async fetchNotificationPage(page) {
			const result = await getNotificationsApi({
				page,
				pageSize: this.notificationPageSize
			})
			const data = result || {}
			const rows = Array.isArray(result) ? result : (data.list || data.records || data.rows ||
				data.items || data.notifications || [])
			const hasTotal = data.total !== undefined && data.total !== null
			const total = hasTotal ? Number(data.total) : rows.length
			const hasNext = data.hasNext === true || data.hasMore === true
			const hasMore = hasNext || (hasTotal ? page * this.notificationPageSize < total :
				rows.length >= this.notificationPageSize)
			return { rows, total, hasMore }
		},
		async loadMoreNotifications() {
			if (this.loading || this.loadingMore || !this.notificationHasMore ||
				this.activeCategory === 'human') return
			const requestId = this.notificationRequestId
			const nextPage = this.notificationPage + 1
			this.loadingMore = true
			try {
				const pageData = await this.fetchNotificationPage(nextPage)
				if (requestId !== this.notificationRequestId) return
				const existingIds = {}
				this.systemNotificationList.forEach(item => {
					existingIds[String(item.id)] = true
				})
				const incoming = this.normalizeNotifications(pageData.rows).filter(item => {
					if (existingIds[String(item.id)]) return false
					existingIds[String(item.id)] = true
					return true
				})
				this.systemNotificationList = this.systemNotificationList.concat(incoming)
				this.notificationPage = nextPage
				this.notificationTotal = pageData.total
				this.notificationHasMore = pageData.hasMore
				this.syncMessageSummary()
			} catch (error) {
				console.log('加载更多通知失败：', error)
			} finally {
				if (requestId === this.notificationRequestId) this.loadingMore = false
			}
		},
		syncMessageSummary() {
			this.allMessageList = this.conversationList.concat(this.systemNotificationList)
			const totalCount = this.allMessageList.length
			this.messageList = [{
				name: totalCount > 0 ? `全部（${totalCount}）` : '全部',
				count: totalCount
			}, {
				name: '健康管理团队',
				type: 'human',
				count: this.conversationList.length
			}, {
				name: '系统通知',
				type: 'system',
				count: this.systemNotificationList.length
			}]
			this.applyFilters()
			this.calcTotalUnread()
		},
		normalizeConversations(list) {
			return (list || []).map(item => {
				const unreadCount = Number(item.unread || 0)
				return {
					id: item.id,
					name: item.name || '私人健康顾问',
					type: item.type || 'human',
					lastMsg: item.lastMsg || '',
					rawTime: item.createTime || item.sendTime || item.time || '',
					time: this.formatTime(item.createTime || item.sendTime || item.time),
					unreadCount: unreadCount,
					showDot: unreadCount > 0,
					bgColor: '#E8F0FF'
				}

			})

		},
		normalizeNotifications(list) {
			return (list || []).map(item => {
				const localRead = this.localReadNotificationIds.indexOf(item.id) !== -1
				const isRead = !!item.isRead || localRead
				const unreadCount = isRead ? 0 : 1
				return {
					id: item.id,
					name: item.title || '系统通知',
					type: 'system',
					title: item.title || '系统通知',
					content: item.content || '',
					lastMsg: item.content || '',
					rawTime: item.createTime || item.sendTime || item.time || '',
					time: this.formatTime(item.createTime || item.sendTime || item.time),
					unreadCount: unreadCount,
					showDot: false,
					isRead: isRead,
					bgColor: '#FFF3E8'
				}
			})
		},
		applyFilters() {
			let sourceList = this.allMessageList
			if (this.activeCategory === 'human') {
				sourceList = this.conversationList
			} else if (this.activeCategory === 'system') {
				sourceList = this.systemNotificationList
			}
			const keyword = (this.keyword || '').trim().toLowerCase()
			if (!keyword) {
				this.chatHistory = sourceList
				return
			}
			this.chatHistory = sourceList.filter(item => {
				const name = item.name || ''
				const lastMsg = item.lastMsg || ''
				const title = item.title || ''
				return name.toLowerCase().indexOf(keyword) > -1 ||
					lastMsg.toLowerCase().indexOf(keyword) > -1 ||
					title.toLowerCase().indexOf(keyword) > -1
			})
		},

		tabClick(item) {
			const tab = item
			this.activeCategory = tab && tab.type ? tab.type : ''
			this.applyFilters()
		},
		bindSearchInput(children) {
			; (children || []).forEach(child => {
				if (!child) return
				if (child.$options && child.$options.name === 'u--input' && !child.__searchInputBound) {
					child.__searchInputBound = true
					const originalEmit = child.$emit.bind(child)
					child.$emit = (eventName, value) => {
						if (eventName === 'input' || eventName === 'change') {
							this.keyword = value === undefined || value === null ? '' : String(value)
							this.applyFilters()
						}
						return originalEmit(eventName, value)
					}
				}
				if (child.$children && child.$children.length) {
					this.bindSearchInput(child.$children)
				}
			})
		},
		getIconName(baseName, index) {

			// 如果当前选中，使用 fill 结尾的实心图标，否则使用空心图标
			if (this.current === index) {
				console.log(baseName)
				return `${baseName}-fill`;
			}
			return baseName;
		},
		routeTo(res) {

			if (typeof res === 'string') {
				this.$safeJump(res)
				return
			}
			if (!res) return
			if (res.type === 'system') {
				uni.showModal({
					title: res.title || res.name || '系统通知',
					content: res.content || res.lastMsg || '暂无通知内容',
					showCancel: false,
					confirmText: '我知道了',
					success: result => {
						if (result.confirm) {

							this.markNotificationRead(res)
						}
					}
				})
				return
			}
			this.markAllConversationsRead()
			uni.navigateTo({
				url: '/packageBusiness/pages/index/consultation?conversationId=' + encodeURIComponent(res.id)
			})
		},
		// 进入健康管理团队：将所有会话标记为全部已读
		async markAllConversationsRead() {
			const unreadList = this.conversationList.filter(item => item && item.id && Number(item.unreadCount || 0) > 0)
			if (!unreadList.length) return
			const results = await Promise.allSettled(
				unreadList.map(item => postConversationsByIdReadApi({ id: item.id }))
			)
			results.forEach((result, index) => {
				if (result.status === 'fulfilled') {
					const target = unreadList[index]
					target.unreadCount = 0
					target.showDot = false
				} else {
					console.log('标记会话已读失败：', result.reason)
				}
			})
			this.applyFilters()
			this.calcTotalUnread()
			uni.$emit('refreshTabbarUnread')
		},
		// 系统通知：仅将当前点击的这一条标记为已读
async markNotificationRead(item) {
  console.log(item)
  if (!item.id) {
    console.warn('id为空，跳过请求')
    return
  }
  try {
    const res = await putNotificationsReadbyidApi({ notificationId: item.id })
    //  成功之后：重新加载对话列表（最稳妥，和后端状态一致）
    await this.loadConversations()
	uni.$emit('refreshTabbarUnread')
  } catch (e) {
    console.log('报错：', e)
    uni.showToast({ title: '标记已读失败', icon: 'none' })
  }
},


		formatTime(value) {
			if (!value) return ''
			if (typeof value === 'number') {
				const date = new Date(value)
				return isNaN(date.getTime()) ? '' : this.formatDate(date)
			}
			let text = String(value)
			// 专门兼容 ISO 2026-10-27T18:38:06 格式，优先处理T分隔
			if (text.includes('T')) {
				text = text.replace('T', ' ')
			} else {
				text = text.replace(/-/g, '/')
			}
			const date = new Date(text)
			if (isNaN(date.getTime())) return String(value)
			return this.formatDate(date)
		},
		formatDate(date) {
			const now = new Date()
			const pad = num => (Number(num) < 10 ? '0' + num : '' + num)
			const timeText = pad(date.getHours()) + ':' + pad(date.getMinutes())
			const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
			const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
			const dayDiff = Math.round((startOfToday - startOfDate) / 86400000)
			if (dayDiff === 0) return timeText
			if (dayDiff === 1) return '昨天 ' + timeText
			if (date.getFullYear() === now.getFullYear()) {
				return pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' + timeText
			}
			return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' + timeText
		}


	},
	onReady() {

	},
};
</script>

<style>
.msg-desc {
	flex: 1;
	min-width: 0;
	font-size: 24rpx;
	color: #909399;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.list-footer,
.empty-tip {
	text-align: center;
	color: #909399;
	font-size: 24rpx;
	padding: 28rpx 0 40rpx;
}



.msg-item {
	background: #ffffff;
	border-radius: 24rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	display: flex;
	align-items: center;
}

.msg-icon-wrap {
	width: 96rpx;
	height: 96rpx;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	flex-shrink: 0;
}

.msg-icon {
	font-size: 44rpx;
}

.online-dot {
	width: 20rpx;
	height: 20rpx;
	background: #28c76f;
	border: 4rpx solid #fff;
	border-radius: 50%;
	position: absolute;
	right: -4rpx;
	bottom: -4rpx;
}

.msg-content {
	flex: 1;
	min-width: 0;
}

.msg-title-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 12rpx;
}

.msg-title {
	font-size: 26rpx;
	font-weight: bold;
	color: #111;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.msg-time {
	font-size: 26rpx;
	color: #999;
}

.msg-desc-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	min-width: 0;
}

.msg-desc {
	font-size: 28rpx;
	color: #666;
}

/* 红色角标 数字1 */
.red-badge {
	min-width: 40rpx;
	height: 40rpx;
	padding: 0 10rpx;
	background: #f53f3f;
	border-radius: 50rpx;
	color: #fff;
	font-size: 22rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

/* 最右侧箭头 */
.icon-arrow {
	font-size: 30rpx;
	color: #cccccc;
	flex-shrink: 0;
	margin-left: 20rpx;
}
</style>
