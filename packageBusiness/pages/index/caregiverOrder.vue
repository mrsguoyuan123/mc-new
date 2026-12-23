<template>
	<view class="page-order" :class="isHomeService ? 'theme-home' : 'theme-escort'">
		<!-- 自定义导航栏 -->
		<view class="top-bar">
			<view class="status-bar" :style="{ height: (statusBarHeight || 0) + 'px' }"></view>
			<view class="order-nav" :style="{ height: navBarHeight + 'px', paddingRight: navRightPadding + 'px' }">
				<view class="nav-back" @click="handleBack">
					<u-icon name="arrow-left" color="#1f2d3d" size="38rpx"></u-icon>
				</view>
				<view class="nav-titles">
					<text class="nav-title">{{ pageTitle }}</text>
					<text class="nav-sub">{{ pageSubtitle }}</text>
				</view>
				<view class="nav-right">
					<text class="nav-right-label">剩余可用权益</text>
					<text class="nav-right-value">{{ escortCount === null ? '--' : escortCount }} 次</text>
				</view>
			</view>
		</view>

		<view class="page-caregiverOder" :style="{ paddingTop: navTotalHeight + 'px' }">
			<!-- 加载态 -->
			<view v-if="pageLoading" class="state-box">
				<u-loading-icon mode="circle" :color="themeColor" size="48rpx"></u-loading-icon>
				<text class="state-text">正在加载预约信息...</text>
			</view>

			<!-- 无有效预约态 -->
			<view v-else-if="!booking" class="state-box">
				<u-icon name="file-text" color="#c0c4cc" size="80rpx"></u-icon>
				<text class="state-title">{{ pageError || '暂无进行中的服务预约' }}</text>
				<text class="state-desc">您可前往预约页提交陪诊或上门服务预约</text>
				<button class="state-btn" @click="goApply">去预约</button>
			</view>

			<block v-else>
				<!-- 预约状态卡片 -->
				<view class="booking-card">
					<view class="booking-topline">
						<view class="booking-tag">
							<u-icon name="checkmark-circle" color="#ffffff" size="30rpx"></u-icon>
							<text class="booking-tag-text">{{ statusText }}</text>
						</view>
						<text class="booking-type">{{ serviceTypeText }}</text>
					</view>
					<view class="booking-name">{{ serviceName }}</view>
					<view class="booking-divider"></view>
					<view class="booking-info-row">
						<view class="booking-info-item">
							<u-icon name="calendar" color="#ffffff" size="36rpx"></u-icon>
							<view class="booking-info-text">
								<text class="booking-info-label">{{ dateLabel }}</text>
								<view class="flex-start">
									<view class="booking-info-value">{{ booking.serviceDate || '--' }}</view>
								</view>
							</view>
						</view>
						<view class="booking-info-item">
							<u-icon name="clock" color="#ffffff" size="34rpx"></u-icon>
							<view class="booking-info-text">
								<text class="booking-info-label">{{ timeLabel }}</text>
								<view class="flex-start">
									<view class="booking-info-value">{{ periodName }}</view>
									<view v-if="periodTime" class="booking-info-sub">{{ periodTime }}</view>
								</view>
							</view>
						</view>
					</view>
					<view v-if="destination" class="booking-destination">
						<u-icon name="map-fill" color="#ffffff" size="30rpx"></u-icon>
						<text class="booking-destination-text">{{ destinationLabel }}：{{ destination }}</text>
					</view>
					<view v-if="bookingRemark" class="booking-destination booking-remark-row">
						<u-icon name="file-text" color="#ffffff" size="28rpx"></u-icon>
						<text class="booking-destination-text">{{ remarkLabel }}：{{ bookingRemark }}</text>
					</view>
				</view>

				<!-- 对接驻点 -->
				<view class="section-title">对接驻点</view>
				<view class="station-card">
					<view class="station-head">
						<image v-if="caregiverAvatar && !avatarError" class="station-avatar" :src="caregiverAvatar"
							mode="aspectFill" @error="avatarError = true">
						</image>
						<view v-else class="station-avatar station-avatar-empty">
							<u-icon name="account" color="#ffffff" size="56rpx"></u-icon>
						</view>
						<view class="station-meta">
							<view class="station-name-line">
								<text class="station-name">{{ caregiverName }}</text>
								<view class="station-cert">已实名认证</view>
							</view>
							<text class="station-desc">{{ stationDesc }}</text>

						</view>

						<view v-if="hasRating" class="station-rating">
							<u-icon name="star-fill" color="#ff8800" size="30rpx"></u-icon>
							<text class="station-rating-text">{{ formatRating(caregiver.rating || caregiverInfo.rating)
							}}</text>
						</view>
					</view>
					<view v-if="stationTags.length" class="station-tags">
						<text v-for="(tag, idx) in stationTags" :key="idx" class="station-tag">{{ tag }}</text>
					</view>
					<view class="station-btn-row">
						<view class="station-btn station-btn-primary" @click="handleCall">
							<u-icon name="phone" color="#ffffff" size="36rpx"></u-icon>
							<text>电话沟通</text>
						</view>
					</view>
				</view>

				<!-- 服务指引 -->
				<view class="guide-card">
					<view class="guide-head">
						<u-icon :name="isHomeService ? 'home' : 'file-text'" :color="themeColor" size="36rpx"></u-icon>
						<text class="guide-title">{{ guideTitle }}</text>
					</view>
					<view v-for="(item, idx) in guideList" :key="idx" class="guide-item">
						<text class="guide-index">{{ idx + 1 }}.</text>
						<text class="guide-content">
							<text class="guide-keyword">{{ item.keyword }}</text>：
							<text class="guide-desc font-info">{{ item.content }}</text>

						</text>
					</view>
				</view>

				<!-- 取消预约 -->
				<view v-if="canCancel" class="cancel-card" @click="handleCancel">
					<u-icon name="reload" color="#606266" size="34rpx"></u-icon>
					<text class="cancel-text">{{ cancelButtonText }}</text>
				</view>
				<text class="cancel-tip">{{ cancelTip }}</text>
				<view class="bottom-placeholder"></view>
			</block>
		</view>

		<myTabbar></myTabbar>
		<u-toast ref="uToast"></u-toast>
	</view>
</template>

<script>
import { mapState } from 'vuex'
import myTabbar from '@/components/myTabbar.vue'
import {
	getMeEscortApi,
	getMeEscortCaregiversApi,
	getMeEscortBookingsApi,
	postMeEscortBookingsByIdCancelApi,
	buildFileAccessUrl
} from '@/api/frontApikit.js'

const PERIOD_NAME_MAP = {
	MORNING: '上午陪诊',
	AFTERNOON: '下午陪诊',
	FULLDAY: '全天陪诊'
}
const HOME_PERIOD_NAME_MAP = {
	MORNING: '上午上门',
	AFTERNOON: '下午上门',
	FULLDAY: '全天上门'
}
const PERIOD_TIME_MAP = {
	MORNING: '08:00 - 12:00',
	AFTERNOON: '13:30 - 17:30',
	FULLDAY: '08:00 - 17:00'
}
const HOME_PERIOD_TIME_MAP = {
	MORNING: '09:00 - 10:00',
	AFTERNOON: '14:00 - 16:00',
	FULLDAY: ''
}
const STATUS_TEXT_MAP = {
	WAIT_ACCEPT: '待接单 · 请耐心等待',
	CONFIRMED: '已确认 · 驻点将与您联系',
	IN_SERVICE: '服务中 · 请保持电话畅通'
}
const ACTIVE_BOOKING_STATUS = ['WAIT_ACCEPT', 'CONFIRMED', 'IN_SERVICE']
const HOME_REMARK = '上门协助健康管理'

export default {
	options: {
		styleIsolation: 'shared'
	},
	components: {
		myTabbar
	},
	data() {
		return {
			pageLoading: true,
			pageError: '',
			cancelling: false,
			escortCount: null,
			booking: null,
			caregiver: {},
			dedicatedCaregiverId: null,
			avatarError: false
		}
	},
	computed: {
		...mapState(['statusBarHeight', 'menuButton']),
		navBarHeight() {
			const menu = this.menuButton || {}
			const statusBarHeight = Number(this.statusBarHeight) || 0
			if (menu.top && menu.height) {
				const capsuleGap = Math.max(menu.top - statusBarHeight, 0)
				return Math.max(capsuleGap * 2 + menu.height, 40)
			}
			return 44
		},
		navTotalHeight() {
			return (Number(this.statusBarHeight) || 0) + this.navBarHeight
		},
		navRightPadding() {
			const menu = this.menuButton || {}
			const capsuleWidth = Number(menu.width) || 0
			return capsuleWidth ? capsuleWidth + 20 : 12
		},
		serviceType() {
			const booking = this.booking || {}
			const info = booking.caregiverInfo || {}
			const serviceType = booking.serviceType || info.serviceType
			if (serviceType) return serviceType
			const remarks = [booking.remark, info.remark]
			return remarks.indexOf(HOME_REMARK) !== -1 ? 'HOME_ASSIST' : 'HOSPITAL_ESCORT'
		},
		isHomeService() {
			return this.serviceType === 'HOME_ASSIST'
		},
		themeColor() {
			return this.isHomeService ? '#0b8f73' : '#2f66d8'
		},
		pageTitle() {
			return this.isHomeService ? '上门服务详情' : '陪诊服务详情'
		},
		pageSubtitle() {
			return this.isHomeService ? '居家健康协助 · 专属一对一' : '门诊全程跟进 · 专属一对一'
		},
		serviceName() {
			return this.isHomeService ? HOME_REMARK : '医院陪诊服务'
		},
		serviceTypeText() {
			return this.isHomeService ? '上门服务' : '医院陪诊'
		},
		dateLabel() {
			return this.isHomeService ? '上门日期' : '陪诊日期'
		},
		timeLabel() {
			return this.isHomeService ? '上门时段' : '陪诊时段'
		},
		periodName() {
			const booking = this.booking || {}
			const info = booking.caregiverInfo || {}
			const period = String(booking.period || info.period || '').toUpperCase()
			const map = this.isHomeService ? HOME_PERIOD_NAME_MAP : PERIOD_NAME_MAP
			return map[period] || (this.isHomeService ? '上门时间待确认' : '门诊陪诊')
		},
		periodTime() {
			const booking = this.booking || {}
			const info = booking.caregiverInfo || {}
			const start = this.normalizeTime(booking.startTime || info.startTime)
			const end = this.normalizeTime(booking.endTime || info.endTime)
			if (start && end) return `${start} - ${end}`
			if (start || end) return start || end
			const period = String(booking.period || info.period || '').toUpperCase()
			const map = this.isHomeService ? HOME_PERIOD_TIME_MAP : PERIOD_TIME_MAP
			return map[period] || ''
		},
		statusText() {
			return STATUS_TEXT_MAP[this.booking && this.booking.status] || '预约处理中'
		},
		caregiverInfo() {
			return (this.booking && this.booking.caregiverInfo) || {}
		},
		caregiverAvatar() {
			const booking = this.booking || {}
			const avatar = this.caregiverInfo.avatar || this.caregiver.avatar || booking.caregiverAvatar || ''
			return avatar ? buildFileAccessUrl(avatar) : ''
		},
		caregiverPhone() {
			const booking = this.booking || {}
			return this.caregiverInfo.phone || this.caregiver.phone || booking.caregiverPhone || ''
		},
		caregiverName() {
			const booking = this.booking || {}
			return this.caregiverInfo.name || this.caregiver.name || booking.caregiverName || '专属驻点'
		},
		destination() {
			if (this.isHomeService) {
				const address = this.firstNonEmpty([
					this.booking.serviceAddress,
					this.booking.address,
					this.booking.homeAddress,
					this.booking.visitAddress,
					this.booking.serviceLocation,
					this.caregiverInfo.serviceAddress,
					this.caregiverInfo.address,
					this.caregiverInfo.homeAddress,
					this.booking.patientAddress,
					this.booking.patient && this.booking.patient.address
				])
				return address || '具体上门地址由驻点电话确认'
			}
			const hospital = this.caregiverInfo.hospital || ''
			const department = this.caregiverInfo.department || ''
			return [hospital, department].filter(Boolean).join(' · ') || '就诊医院及科室由驻点电话确认'
		},
		destinationLabel() {
			return this.isHomeService ? '上门地址' : '就诊信息'
		},
		remarkLabel() {
			return this.isHomeService ? '服务备注' : '陪诊说明'
		},
		bookingRemark() {
			const remarks = [this.booking.remark, this.caregiverInfo.remark]
				.filter(Boolean)
				.map(remark => String(remark).trim())
				.filter(Boolean)
			if (this.isHomeService) {
				return remarks.find(remark => remark !== HOME_REMARK) || ''
			}
			return remarks[0] || ''
		},
		stationDesc() {
			if (this.caregiver.desc) return this.caregiver.desc
			if (this.caregiver.expYears) return `从业${this.caregiver.expYears}年 · 已实名认证`
			if (this.isHomeService) return '专属驻点上门 · 已实名认证'
			const hospital = this.caregiverInfo.hospital || this.caregiver.hospital || ''
			return hospital ? `${hospital} · 已实名认证` : '专属陪诊驻点 · 已实名认证'
		},
		stationTags() {
			const tags = Array.isArray(this.caregiver.tags) ? this.caregiver.tags.slice(0, 3) : []
			return tags
		},
		hasRating() {
			const rating = this.caregiver.rating || this.caregiverInfo.rating
			return rating !== undefined && rating !== null && rating !== '' && Number(rating) > 0
		},
		guideTitle() {
			return this.isHomeService ? '上门服务当日指引' : '就诊当日服务指引'
		},
		guideList() {
			if (this.isHomeService) {
				return [
					{ keyword: '行前确认', content: '驻点将在服务前1天电话确认上门地址、服务时间及健康需求，请保持电话畅通。' },
					{ keyword: '资料准备', content: '请提前准备病历、近期检查报告、用药清单及需要协助整理的健康资料。' },
					{ keyword: '上门协助', content: '服务包括居家康复辅导、用药核对、健康资料整理与拍照留痕，具体以双方确认安排为准。' },
					{ keyword: '服务确认', content: '服务结束后，请与驻点核对本次服务记录及后续注意事项。' }
				]
			}
			return [
				{ keyword: '集合接洽', content: '驻点将在就诊前30分钟在医院正门或门诊大厅导医台等候。' },
				{ keyword: '证件携带', content: '请随身携带用户身份证、医保卡及既往出院小结、手术记录等资料。' },
				{ keyword: '全程陪同', content: '涵盖挂号、排队取号、轮椅借用、辅助问诊、检查陪护、缴费及取药代办。' },
				{ keyword: '就诊小结', content: '就诊结束后驻点将整理专科医嘱及复诊检查清单同步至系统。' }
			]
		},
		canCancel() {
			const status = this.booking && this.booking.status
			return !status || ['WAIT_ACCEPT', 'CONFIRMED'].indexOf(status) !== -1
		},
		cancelButtonText() {
			return '取消预约 (权益全额返还)'
		},
		cancelTip() {
			if (this.booking && this.booking.status === 'IN_SERVICE') {
				return '服务已开始，暂不支持线上取消；如需帮助请联系客服或驻点'
			}
			return '如需调整预约时间，可取消后重新提交；取消后返还1次服务次数'
		}
	},
	created() {
		this.loadPageData()
	},
	methods: {
		// 剩余次数和有效预约以 /me/escort 为准，预约列表用于补齐联系及就诊信息。
		async loadPageData() {
			this.pageLoading = true
			this.pageError = ''
			this.avatarError = false
			uni.showLoading({ title: '加载中...', mask: true })
			try {
				const [escortRes, caregiverRes, bookingRes] = await Promise.all([
					getMeEscortApi().catch(error => { console.warn('获取陪诊权益失败', error); return null }),
					getMeEscortCaregiversApi().catch(error => { console.warn('获取驻点列表失败', error); return [] }),
					getMeEscortBookingsApi().catch(error => { console.warn('获取预约列表失败', error); return [] })
				])

				const escort = escortRes && escortRes.escort ? escortRes.escort : (escortRes || {})
				this.escortCount = escort.escortCount !== undefined && escort.escortCount !== null
					? escort.escortCount
					: null
				this.dedicatedCaregiverId = escort.dedicatedCaregiverId || null

				const caregivers = this.extractList(caregiverRes)
				const bookingList = this.extractList(bookingRes)
					.map(item => this.normalizeBooking(item))
				const activeBooking = this.pickActiveBooking(escort.activeBooking, bookingList)
				this.booking = activeBooking
				const bookingCaregiverId = activeBooking && (
					(activeBooking.caregiverInfo && activeBooking.caregiverInfo.id) || activeBooking.caregiverId
				)
				this.caregiver = this.findCaregiver(caregivers, this.dedicatedCaregiverId) ||
					this.findCaregiver(caregivers, bookingCaregiverId) ||
					caregivers[0] || {}
				this.avatarError = false
				if (!activeBooking) {
					this.pageError = '暂无进行中的服务预约'
				}
			} catch (error) {
				console.error('服务详情加载失败', error)
				this.pageError = (error && error.message) || '加载失败，请稍后重试'
				uni.showToast({ title: this.pageError, icon: 'none' })
			} finally {
				this.pageLoading = false
				uni.hideLoading()
			}
		},
		findCaregiver(caregivers, id) {
			if (id === undefined || id === null || id === '') return null
			return caregivers.find(item => {
				const caregiverId = item.caregiverId || item.id
				return caregiverId !== undefined && caregiverId !== null && String(caregiverId) === String(id)
			}) || null
		},
		hasValue(value) {
			return value !== undefined && value !== null && value !== ''
		},
		firstNonEmpty(values) {
			for (let i = 0; i < values.length; i += 1) {
				if (this.hasValue(values[i])) return String(values[i]).trim()
			}
			return ''
		},
		normalizeTime(value) {
			if (!this.hasValue(value)) return ''
			const text = String(value).trim()
			const match = text.match(/^\d{1,2}:\d{2}/)
			return match ? match[0].padStart(5, '0') : text
		},
		normalizeBooking(source) {
			if (!source) return null
			const info = Object.assign({}, source.caregiverInfo || {})
			const fields = {
				id: 'caregiverId',
				name: 'caregiverName',
				avatar: 'caregiverAvatar',
				phone: 'caregiverPhone',
				hospital: 'hospital',
				department: 'department',
				remark: 'remark',
				serviceType: 'serviceType',
				startTime: 'startTime',
				endTime: 'endTime'
			}
			Object.keys(fields).forEach(key => {
				if (!this.hasValue(info[key]) && this.hasValue(source[fields[key]])) {
					info[key] = source[fields[key]]
				}
			})
			const booking = Object.assign({}, source, { caregiverInfo: info })
			if (!booking.serviceType && info.serviceType) booking.serviceType = info.serviceType
			if (!booking.serviceType && [booking.remark, info.remark].indexOf(HOME_REMARK) !== -1) {
				booking.serviceType = 'HOME_ASSIST'
			}
			return booking
		},
		mergeBooking(base, priority) {
			if (!base) return this.normalizeBooking(priority)
			if (!priority) return this.normalizeBooking(base)
			const merged = Object.assign({}, base)
			Object.keys(priority).forEach(key => {
				if (key === 'caregiverInfo') return
				const value = priority[key]
				if (key === 'remark' && value === HOME_REMARK &&
					this.hasValue(merged[key]) && merged[key] !== HOME_REMARK) return
				if (this.hasValue(value) || !this.hasValue(merged[key])) merged[key] = value
			})
			const info = Object.assign({}, base.caregiverInfo || {})
			const priorityInfo = priority.caregiverInfo || {}
			Object.keys(priorityInfo).forEach(key => {
				const value = priorityInfo[key]
				if (key === 'remark' && value === HOME_REMARK &&
					this.hasValue(info[key]) && info[key] !== HOME_REMARK) return
				if (this.hasValue(value) || !this.hasValue(info[key])) info[key] = value
			})
			merged.caregiverInfo = info
			return this.normalizeBooking(merged)
		},
		// 优先取 /me/escort 的有效预约；缺失时从列表挑最近一条未结束预约。
		pickActiveBooking(escortActive, bookingList) {
			if (escortActive) {
				const normalizedActive = this.normalizeBooking(escortActive)
				const matched = normalizedActive.id && bookingList.find(item =>
					item.id !== undefined && normalizedActive.id !== undefined &&
					String(item.id) === String(normalizedActive.id)
				)
				return this.mergeBooking(matched, normalizedActive)
			}
			const list = bookingList.filter(item => ACTIVE_BOOKING_STATUS.indexOf(item.status) !== -1)
				.sort((a, b) => {
					const ta = new Date(String(a.serviceDate || a.createTime || '').replace(/-/g, '/')).getTime() || 0
					const tb = new Date(String(b.serviceDate || b.createTime || '').replace(/-/g, '/')).getTime() || 0
					return tb - ta
				})
			if (!list.length) return null
			return this.normalizeBooking(list[0])
		},
		extractList(data) {
			if (Array.isArray(data)) return data
			if (!data) return []
			if (Array.isArray(data.list)) return data.list
			if (Array.isArray(data.records)) return data.records
			if (Array.isArray(data.rows)) return data.rows
			if (Array.isArray(data.items)) return data.items
			if (Array.isArray(data.data)) return data.data
			return []
		},
		formatRating(rating) {
			const num = Number(rating)
			return Number.isFinite(num) && num > 0 ? num.toFixed(1) : '5.0'
		},
		handleCall() {
			const phone = this.caregiverPhone
			if (!phone) {
				uni.showToast({ title: '暂无驻点联系电话，请稍后重试', icon: 'none' })
				return
			}
			uni.makePhoneCall({
				phoneNumber: String(phone),
				fail: error => console.warn('拨号取消或失败', error)
			})
		},
		handleCancel() {
			if (this.cancelling || !this.canCancel || !this.booking || !this.booking.id) return
			const serviceLabel = this.isHomeService ? '上门服务' : '陪诊'
			uni.showModal({
				title: '取消预约',
				content: `确认取消当前${serviceLabel}预约吗？取消后服务次数将全额返还。`,
				confirmText: '确认取消',
				cancelText: '再想想',
				confirmColor: '#f56c6c',
				success: res => {
					if (res.confirm) {
						this.confirmCancel()


					}
				}
			})
		},
		async confirmCancel() {
			this.cancelling = true
			uni.showLoading({ title: '取消中...', mask: true })
			try {
				await postMeEscortBookingsByIdCancelApi({ id: this.booking.id })

				// await this.loadPageData()
				this.$refs.uToast.show({
					message: '预约已取消！\n已退还1次服务次数，您的服务权益已自动恢复。',
					type: "success",
					complete: () => {
						uni.navigateTo({
							url: '/packageBusiness/pages/index/home'
						})
					}
				});


			} catch (error) {
				console.error('取消预约失败', error)
				if (!error || !error.isApiError) {
					uni.showToast({ title: (error && error.message) || '取消失败，请稍后重试', icon: 'none' })
				}
			} finally {
				this.cancelling = false
				uni.hideLoading()
			}
		},
		goApply() {
			uni.navigateTo({ url: '/packageBusiness/pages/index/caregiverApply' })
		},
		handleBack() {
			this.$backOrGoHome()
		}
	}
}
</script>

<style scoped>
.page-caregiverOder {
	padding: 0 24rpx 120rpx;
	box-sizing: border-box;
}

::v-deep .u-toast__content__text {
	line-height: 1.4 !important;
}

.page-order {
	min-height: 100vh;
	background-color: #f5f7f9;
	--theme-color: #0b8f73;
	--theme-dark: #08725c;
	--theme-soft: #e9f5f1;
	--theme-shadow: rgba(11, 143, 115, 0.22);
}

.page-order.theme-escort {
	--theme-color: #2f66d8;
	--theme-dark: #2858bd;
	--theme-soft: #ecf2fc;
	--theme-shadow: rgba(47, 102, 216, 0.22);
}

/* 自定义导航栏 */
.top-bar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 999;
	width: 100%;
	background-color: #ffffff;
}

.status-bar {
	width: 100%;
	background-color: #ffffff;
}

.order-nav {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	padding-left: 24rpx;
	background-color: #ffffff;
}

.nav-back {
	width: 64rpx;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: flex-start;
}

.nav-titles {
	flex: 1 1 auto;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.nav-title {
	display: block;
	font-size: 34rpx;
	font-weight: 700;
	color: #1f2d3d;
	line-height: 1.3;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.nav-sub {
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #909399;
	line-height: 1.2;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.nav-right {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	margin-left: 12rpx;
}

.nav-right-label {
	font-size: 20rpx;
	color: #909399;
	white-space: nowrap;
}

.nav-right-value {
	margin-top: 6rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: var(--theme-color);
}

/* 加载/空态 */
.state-box {
	padding: 180rpx 48rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.state-text {
	margin-top: 24rpx;
	font-size: 28rpx;
	color: #909399;
}

.state-title {
	margin-top: 32rpx;
	font-size: 32rpx;
	font-weight: 700;
	color: #303133;
	text-align: center;
}

.state-desc {
	margin-top: 16rpx;
	font-size: 26rpx;
	color: #909399;
	text-align: center;
}

.state-btn {
	margin-top: 48rpx;
	width: 320rpx;
	height: 84rpx;
	line-height: 84rpx;
	background-color: var(--theme-color);
	color: #ffffff;
	font-size: 30rpx;
	border-radius: 12rpx;
}

/* 预约卡片 */
.booking-card {
	margin: 24rpx 0 0;
	padding: 32rpx 30rpx;
	border-radius: 16rpx;
	background: linear-gradient(135deg, var(--theme-color) 0%, var(--theme-dark) 100%);
	color: #ffffff;
	box-shadow: 0 14rpx 32rpx var(--theme-shadow);
}

.booking-topline {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.booking-tag {
	display: flex;
	align-items: center;
}

.booking-tag-text {
	margin-left: 8rpx;
	font-size: 24rpx;
	opacity: 0.92;
}

.booking-type {
	flex-shrink: 0;
	padding: 5rpx 14rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.28);
	border-radius: 6rpx;
	font-size: 21rpx;
	color: rgba(255, 255, 255, 0.9);
}

.booking-name {
	margin-top: 22rpx;
	font-size: 36rpx;
	font-weight: 700;
	line-height: 1.4;
}

.booking-divider {
	margin: 26rpx 0;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.22);
}

.booking-info-row {
	display: flex;
	align-items: flex-start;
	margin: 0 -10rpx;
}

.booking-info-item {
	flex: 1;
	width: 0;
	padding: 0 10rpx;
	display: flex;
	align-items: flex-start;
	min-width: 0;
}

.booking-info-text {
	margin-left: 14rpx;
	display: flex;
	flex-direction: column;
	min-width: 0;
}

.booking-info-label {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.78);
	line-height: 1.4;
}

.booking-info-text .flex-start {
	gap: 10rpx
}

.booking-info-value {
	/* margin-top: 12rpx; */
	font-size: 29rpx;
	font-weight: 700;
	white-space: nowrap;

}

.booking-info-sub {
	margin-top: 6rpx;
	font-size: 23rpx;
	line-height: 1.45;
	color: rgba(255, 255, 255, 0.8);
	white-space: nowrap;
}

.booking-destination {
	margin-top: 30rpx;
	padding-top: 28rpx;
	border-top: 1rpx solid rgba(255, 255, 255, 0.18);
	display: flex;
	align-items: center;
}

.booking-destination-text {
	flex: 1;
	min-width: 0;
	margin-left: 12rpx;
	font-size: 25rpx;
	line-height: 1.55;
	color: rgba(255, 255, 255, 0.95);
	word-break: break-word;
}

.booking-remark-row {
	margin-top: 20rpx;
	padding-top: 20rpx;
}

/* 区块标题 */
.section-title {
	margin: 32rpx 4rpx 18rpx;
	font-size: 30rpx;
	font-weight: 600;
	color: #222;
}

/* 对接驻点卡 */
.station-card {
	padding: 28rpx 24rpx;
	background-color: #ffffff;
	border: 1rpx solid #e9edf0;
	border-radius: 14rpx;
}

.station-head {
	display: flex;
	align-items: flex-start;
}

.station-avatar {
	width: 96rpx;
	height: 96rpx;
	border-radius: 14rpx;
	flex-shrink: 0;
	background-color: var(--theme-soft);
}

.station-rating {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	margin-left: 12rpx;

}

.station-avatar-empty {
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, var(--theme-color), var(--theme-dark));
}

.station-meta {
	flex: 1;
	min-width: 0;
	margin-left: 24rpx;
}

.station-name-line {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}

.station-name {
	font-size: 34rpx;
	font-weight: 800;
	color: #1f2d3d;
}

.station-cert {
	margin-left: 12rpx;
	padding: 4rpx 10rpx;
	border-radius: 6rpx;
	background-color: var(--theme-soft);
	color: var(--theme-color);
	font-size: 20rpx;
}

.station-desc {
	margin-top: 12rpx;
	font-size: 24rpx;
	color: #909399;
	line-height: 1.5;
}

.station-tags {
	margin-top: 18rpx;
	display: flex;
	flex-wrap: wrap;
	margin-left: 120rpx;
}

.station-tag {
	margin: 0 14rpx 12rpx 0;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	background-color: #f2f3f5;
	color: #5a5f6b;
	font-size: 24rpx;
}



.station-rating-text {
	margin-left: 6rpx;
	font-size: 32rpx;
	font-weight: 800;
	color: #ff8800;
}

.station-btn-row {
	margin-top: 28rpx;
	display: flex;
}

.station-btn {
	flex: 1;
	height: 76rpx;
	border-radius: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30rpx;
	font-weight: 700;
}

.station-btn text {
	margin-left: 10rpx;
}

.station-btn-primary {
	background-color: var(--theme-color);
	color: #ffffff;
}

.station-btn-plain {
	background-color: #eaf1ff;
	color: #2563ff;
}

/* 服务指引 */
.guide-card {
	margin: 20rpx 0 0;
	padding: 28rpx 24rpx;
	background-color: #ffffff;
	border: 1rpx solid #e9edf0;
	border-radius: 14rpx;
}

.guide-head {
	display: flex;
	align-items: center;
}

.guide-title {
	margin-left: 12rpx;
	font-size: 30rpx;
	font-weight: 600;
	color: #1f2d3d;
}

.guide-item {
	margin-top: 24rpx;
	display: flex;
	align-items: flex-start;
}

.guide-index {
	font-size: 28rpx;
	font-weight: 700;
	color: #1f2d3d;
	line-height: 1.5;
}

.guide-content {
	flex: 1;
	margin-left: 8rpx;
	font-size: 26rpx;
	color: #4a4f59;
	line-height: 1.6;
}

.guide-keyword {
	color: #1f2d3d;
	font-weight: 700;
}

/* 取消预约 */
.cancel-card {
	margin: 24rpx 0 0;
	height: 76rpx;
	border-radius: 12rpx;
	background-color: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
}

.cancel-text {
	margin-left: 12rpx;
	font-size: 28rpx;
	color: #909399;
	/* font-weight: 600; */
}

.cancel-tip {
	display: block;
	margin: 20rpx 8rpx 0;
	font-size: 22rpx;
	line-height: 1.6;
	color: #a0a3ab;
	text-align: center;
}

.bottom-placeholder {
	height: calc(160rpx + env(safe-area-inset-bottom));
}

.guide-desc {
	font-size: 25rpx;
}
</style>
