<template>
	<view class="page-caregiver" :class="activeTab === 'homeHelp' ? 'theme-home' : 'theme-escort'">
		<!-- 加载态 -->
		<view v-if="pageLoading" class="state-box">
			<u-loading-icon mode="circle" color="#089e73" size="48rpx"></u-loading-icon>
			<text class="state-text">正在加载预约信息...</text>
		</view>

		<!-- 无绑定驻点/异常态 -->
		<view v-else-if="!station" class="state-box">
			<u-icon name="account" color="#c0c4cc" size="72rpx"></u-icon>
			<text class="state-title">{{ pageError || '暂无可预约的专属驻点' }}</text>
			<text class="state-desc">请联系客服确认权益后重试</text>
			<button class="state-btn" @click="loadPageData">刷新重试</button>
		</view>

		<template v-else>
			<view class="page-content">
				<!-- 服务类型 -->
				<view class="tab-wrap">
					<view class="tab-item" :class="{active: activeTab === 'escort'}" @click="switchTab('escort')">
						<u-icon name="account" :color="activeTab === 'escort' ? '#2f66d8' : '#7b8490'" size="30rpx"></u-icon>
						<text>医院陪诊</text>
					</view>
					<view class="tab-item" :class="{active: activeTab === 'homeHelp'}" @click="switchTab('homeHelp')">
						<u-icon name="home" :color="activeTab === 'homeHelp' ? '#0b8f73' : '#7b8490'" size="30rpx"></u-icon>
						<text>上门协助</text>
					</view>
				</view>

				<!-- 专属驻点 -->
				<view class="service-banner">
					<view class="banner-head">
						<view class="banner-icon-wrap">
							<u-icon name="account-fill" :color="themeColor" size="38rpx"></u-icon>
						</view>
						<view class="banner-heading">
							<text class="banner-title">{{ activeTab === 'homeHelp' ? '专属驻点上门协助' : '专属驻点陪诊' }}</text>
							<text class="banner-station">{{ station.name || '已绑定驻点' }}</text>
						</view>
						<text class="banner-status">已绑定</text>
					</view>
					<text class="banner-desc">
						{{ activeTab === 'homeHelp'
							? '上门协助健康管理主要用于居家康复辅导、用药核对与健康资料拍照，只需预约日期和上门时段。'
							: '您与驻点为一对一服务关系，系统已锁定专属驻点。预约时确认日期和就诊时段即可。' }}
					</text>
					<view class="banner-foot">
						<u-icon name="checkmark-circle" :color="themeColor" size="24rpx"></u-icon>
						<text>无需选择人员 · 陪诊与上门共用剩余次数</text>
					</view>
				</view>

				<view class="booking-panel">
					<!-- 选择日期 -->
					<view class="form-section date-section">
						<view class="section-heading-row">
							<view class="section-head">
								<u-icon name="calendar" :color="themeColor" size="32rpx"></u-icon>
								<text class="section-title">{{ activeTab==='homeHelp'?'上门日期':'就诊日期' }}</text>
							</view>
							<text class="section-hint">明天起10天</text>
						</view>

						<scroll-view scroll-x class="date-scroll" :show-scrollbar="false">
							<view class="date-list">
								<view v-for="(d, idx) in dateList" :key="d.date" class="date-cell" :class="[
									selectedDateIndex === idx ? 'active' : '',
									isDateFull(d) ? 'full' : ''
								]" @click="onSelectDate(idx)">
									<text class="date-week">{{ d.week }}</text>
									<text class="date-day">{{ d.day }}</text>
									<text class="date-state">{{ isDateFull(d) ? '约满' : '可选' }}</text>
								</view>
							</view>
						</scroll-view>
					</view>

					<!-- 时段 -->
					<view class="form-section period-section">
						<view class="section-heading-row">
							<view class="section-head">
								<u-icon name="clock" :color="themeColor" size="32rpx"></u-icon>
								<text class="section-title">{{ activeTab==='homeHelp'?'上门时段':'就诊时段' }}</text>
							</view>
							<text v-if="selectedDateIndex !== null" class="selected-date-text">{{ dateList[selectedDateIndex].date }}</text>
							<text v-else class="section-hint">请先选择日期</text>
						</view>

						<view class="period-list">
							<view v-for="period in currentPeriodList" :key="period.value" class="period-card" :class="[
								selectedPeriod === period.value ? 'active' : '',
								selectedDateIndex !== null && isPeriodDisabled(period.value) ? 'disabled' : ''
							]" @click="onSelectPeriod(period.value)">
								<view class="period-info">
									<view class="period-title-row">
										<text class="period-name">{{ period.name }}</text>
										<text class="period-time">{{ period.time }}</text>
									</view>
									<text class="period-sub">{{ period.subtitle }}</text>
								</view>
								<view class="period-side">
									<text v-if="selectedDateIndex !== null && isPeriodDisabled(period.value)" class="period-tag tag-disabled">约满</text>
									<u-icon v-else-if="selectedPeriod === period.value" name="checkmark-circle-fill" :color="themeColor" size="38rpx"></u-icon>
									<view v-else-if="selectedDateIndex !== null" class="radio-empty"></view>
								</view>
							</view>
						</view>

						<view class="info-tip">
							<u-icon name="info-circle" :color="themeColor" size="26rpx"></u-icon>
							<text class="info-tip-text">{{ activeTab === 'homeHelp' ? '驻点接单后会电话确认上门地址、康复辅导及拍照留痕安排。' : '预约成功后由当前绑定的专属驻点提供服务，不再另行选择陪诊人员。' }}</text>
						</view>
					</view>

					<!-- 陪诊：就诊信息确认 -->
					<view class="form-section visit-section" v-if="activeTab === 'escort'">
						<view class="section-head">
							<u-icon name="file-text" color="#2f66d8" size="32rpx"></u-icon>
							<text class="section-title">就诊信息</text>
						</view>
						<view class="info-list">
							<view class="info-row">
								<text class="info-label">就诊医院</text>
								<text class="info-value">{{ visitInfo.hospital || '—' }}</text>
							</view>
							<view class="info-row">
								<text class="info-label">就诊科室</text>
								<text class="info-value">{{ visitInfo.department || '—' }}</text>
							</view>
							<view class="info-row last">
								<text class="info-label">陪诊说明</text>
								<text class="info-value remark">{{ visitInfo.remark || '—' }}</text>
							</view>
						</view>
					</view>

					<!-- 本次服务扣减 -->
					<view class="quota-section">
						<view class="quota-main">
							<view class="section-title">本次服务扣减</view>
							<view class="quota-source">陪诊与上门协助共用术后服务权益</view>
						</view>
						<view class="quota-balance">
							<view class="quota-left">
								<text class="quota-minus">-1</text>
								<text class="quota-unit">次</text>
								<text class="quota-punctuation">/</text>
								<text class="quota-remain">剩余 {{ escortCount === null ? '—' : escortCount }} 次</text>
							</view>
							<text class="quota-free">免现金支付</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 底部确认按钮 -->
			<view class="bottom-action">
				<button class="submit-btn" :disabled="submitting" @click="onSubmitBooking">
					{{ submitting ? '提交中...' : activeTab === 'homeHelp' ? '确认预约上门协助' : '确认预约陪诊' }}
				</button>
				<text class="bottom-hint">
					{{ activeTab === 'homeHelp' ? '预约成功后，专属驻点将在服务前1天电话沟通具体安排' : '服务前1天陪诊师将与您电话沟通就诊安排' }}
				</text>
			</view>
		</template>

		<myTabbar :current="0"></myTabbar>
		<u-toast ref="uToast"></u-toast>
	</view>
</template>


<script>
import myTabbar from '@/components/myTabbar.vue'
import {
	getMeEscortApi,
	getMeEscortCaregiversApi,
	getMeEscortBookingsApi,
	postMeEscortBookingsApi
} from '@/api/frontApikit.js'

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
			submitting: false,
			pageError: '',
			station: null,
			escortCount: null,
			dedicatedCaregiverId: null,
			activeBooking: null,
			bookingList: [],
			dateList: [],
			selectedDateIndex: null,
			selectedPeriod: '',
			activeTab: 'escort',
			// 陪诊时段（原有）
			escortPeriodList: [
				{ value: 'MORNING', name: '上午门诊陪诊', time: '08:00-12:00', subtitle: '适合空腹采血、专家上午号、常规超声检验及上午出诊医生面诊' },
				{ value: 'AFTERNOON', name: '下午门诊/检查', time: '13:30-17:30', subtitle: '适合造影增强CT/MRI、术后拆线换药、复查报告解读及下午专科' },
				{ value: 'FULLDAY', name: '全天深度陪诊', time: '08:00-17:00', subtitle: '适合跨科室复杂会诊、多项长耗时特检及行动极度不便用户' }
			],
			// 上门时段：value 与接口 busySlots 的时段标识保持一致
			homeHelpPeriodList: [
				{ value: 'MORNING', name: '上午上门', time: '09:00 - 10:00', startTime: '09:00', endTime: '10:00', subtitle: '居家健康协助' },
				{ value: 'AFTERNOON', name: '下午上门', time: '14:00 - 16:00', startTime: '14:00', endTime: '16:00', subtitle: '居家健康协助' }
			]
		}
	},
	computed: {
		themeColor() {
			return this.activeTab === 'homeHelp' ? '#0b8f73' : '#2f66d8'
		},
		currentPeriodList() {
			return this.activeTab === 'homeHelp' ? this.homeHelpPeriodList : this.escortPeriodList
		},
		visitInfo() {
			const latest = this.pickLatestBooking()
			const caregiverInfo = (latest && latest.caregiverInfo) || {}
			return {
				hospital: (latest && latest.hospital) || caregiverInfo.hospital || '',
				department: (latest && latest.department) || caregiverInfo.department || '',
				remark: (latest && latest.remark) || caregiverInfo.remark || ''
			}
		}
	},
	created() {
		this.loadPageData()
	},
	methods: {
		switchTab(tab) {
			this.activeTab = tab
			this.selectedDateIndex = null
			this.selectedPeriod = ''
		},
		async loadPageData(options = {}) {
			const showLoading = options.showLoading !== false
			if (showLoading) this.pageLoading = true
			this.pageError = ''
			if (showLoading) uni.showLoading({ title: '加载中...', mask: true })
			try {
				const [escortRes, caregiverRes, bookingRes] = await Promise.all([
					getMeEscortApi().catch(error => { console.warn('获取陪诊权益失败', error); return null }),
					getMeEscortCaregiversApi().catch(error => { console.warn('获取驻点列表失败', error); return [] }),
					getMeEscortBookingsApi().catch(error => { console.warn('获取预约记录失败', error); return [] })
				])
				const caregivers = this.extractList(caregiverRes)
				this.escortCount = escortRes && escortRes.escortCount !== undefined ? escortRes.escortCount : null
				this.dedicatedCaregiverId = (escortRes && escortRes.dedicatedCaregiverId) || null
				this.activeBooking = (escortRes && escortRes.activeBooking) || null
				if (!caregivers.length) {
					this.station = null
					this.pageError = '暂无可预约的专属驻点陪诊师'
				} else {
					this.station = caregivers.find(item => {
						const caregiverId = item.caregiverId || item.id
						return caregiverId && this.dedicatedCaregiverId &&
							String(caregiverId) === String(this.dedicatedCaregiverId)
					}) || caregivers[0]
					this.buildDateList()
				}
				this.bookingList = this.extractList(bookingRes)
				this.selectedDateIndex = null
				this.selectedPeriod = ''
			} catch (error) {
				console.error('预约页初始化失败', error)
				this.pageError = (error && error.message) || '加载失败，请稍后重试'
				uni.showToast({ title: this.pageError, icon: 'none' })
			} finally {
				if (showLoading) {
					this.pageLoading = false
					uni.hideLoading()
				}
			}
		},
		buildDateList() {
			const weekText = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
			const list = []
			const now = new Date()
			const tomorrow = new Date(now)
			tomorrow.setDate(now.getDate() + 1)
			for (let i = 0; i < 10; i += 1) {
				const d = new Date(tomorrow)
				d.setDate(tomorrow.getDate() + i)
				list.push({
					date: this.formatDate(d),
					week: weekText[d.getDay()],
					day: `${d.getMonth() + 1}/${d.getDate()}`
				})
			}
			this.dateList = list
		},
		formatDate(date) {
			const month = `${date.getMonth() + 1}`.padStart(2, '0')
			const day = `${date.getDate()}`.padStart(2, '0')
			return `${date.getFullYear()}-${month}-${day}`
		},
		getBusyPeriods(date) {
			if (!this.station || !this.station.busySlots || !date) return []
			return this.station.busySlots[date] || []
		},
		isDateFull(cell) {
			return this.currentPeriodList.every(item => this.isPeriodDisabled(item.value, cell.date))
		},
		isPeriodDisabled(period, date) {
			let serviceDate = date
			if (!serviceDate) {
				if (this.selectedDateIndex === null) return true
				const cell = this.dateList[this.selectedDateIndex]
				serviceDate = cell && cell.date
			}
			if (!serviceDate) return true
			const periods = this.getBusyPeriods(serviceDate)
			if (period === 'FULLDAY') {
				const hasHalfDay = periods.includes('MORNING') || periods.includes('AFTERNOON')
				return periods.includes(period) || hasHalfDay
			}
			return periods.includes(period) || periods.includes('FULLDAY')
		},
		onSelectDate(index) {
			const cell = this.dateList[index]
			if (!cell || this.isDateFull(cell)) {
				uni.showToast({ title: '该日期已约满，请选择其他日期', icon: 'none' })
				return
			}
			this.selectedDateIndex = index
			this.selectedPeriod = ''
		},
		onSelectPeriod(period) {
			if (this.selectedDateIndex === null) {
				uni.showToast({ title: '请先选定日期', icon: 'none' })
				return
			}
			if (this.isPeriodDisabled(period)) {
				uni.showToast({ title: '该时段已约满，请选择其他时段', icon: 'none' })
				return
			}
			this.selectedPeriod = period
		},
		pickLatestBooking() {
			const activeBooking = this.activeBooking
			const bookings = this.bookingList.map(item => {
				if (!activeBooking || String(item.id) !== String(activeBooking.id)) return item
				return Object.assign({}, item, activeBooking, {
					caregiverInfo: Object.assign({}, item.caregiverInfo || {}, activeBooking.caregiverInfo || {})
				})
			})
			if (activeBooking && activeBooking.id) {
				const exists = bookings.some(item => String(item.id) === String(activeBooking.id))
				if (!exists) bookings.unshift(activeBooking)
			}
			const escortBookings = bookings.filter(item => {
				const caregiverInfo = item.caregiverInfo || {}
				const serviceType = item.serviceType || caregiverInfo.serviceType
				if (serviceType) return serviceType === 'HOSPITAL_ESCORT'
				// 旧记录可能没有 serviceType，上门预约会带固定备注。
				const remark = item.remark || caregiverInfo.remark
				return remark !== '上门协助健康管理'
			})
			if (!escortBookings.length) return null
			return escortBookings.slice().sort((a, b) => {
				const ta = new Date(String(a.createTime || a.serviceDate || '').replace(/-/g, '/')).getTime() || 0
				const tb = new Date(String(b.createTime || b.serviceDate || '').replace(/-/g, '/')).getTime() || 0
				return tb - ta
			})[0]
		},
		async onSubmitBooking() {
			if (this.submitting || !this.station) return
			if (this.selectedDateIndex === null) {
				this.showToast('请选择日期')
				return
			}
			if (!this.selectedPeriod) {
				this.showToast('请选择时段')
				return
			}
			if (this.escortCount !== null && Number(this.escortCount) <= 0) {
				this.showToast('剩余服务次数不足，请联系客服')
				return
			}
			const cell = this.dateList[this.selectedDateIndex]
			const period = this.currentPeriodList.find(item => item.value === this.selectedPeriod)
			if (!cell || !period) {
				this.showToast('预约信息已失效，请重新选择日期和时段')
				return
			}
			if (this.isPeriodDisabled(period.value, cell.date)) {
				this.showToast('该时段已约满，请选择其他时段')
				return
			}
			const serviceType = this.activeTab === 'homeHelp' ? 'HOME_ASSIST' : 'HOSPITAL_ESCORT'
			const payload = {
				serviceType,
				serviceDate: cell.date
			}
			const successMessage = this.activeTab === 'homeHelp'
				? '上门协助预约成功！驻点将在服务前一天电话沟通安排。'
				: '陪诊预约成功！已为您锁定专属驻点陪诊时间，驻点将在服务前一天电话沟通。'
			if (this.activeTab === 'homeHelp') {
				payload.startTime = period.startTime
				payload.endTime = period.endTime
				payload.remark = '上门协助健康管理'
			} else {
				payload.period = this.selectedPeriod
				payload.caregiverId = this.station.caregiverId || this.station.id || this.dedicatedCaregiverId
			}
			this.submitting = true
			uni.showLoading({ title: '提交预约中...', mask: true })
			try {
				await postMeEscortBookingsApi(payload)
				this.selectedDateIndex = null
				this.selectedPeriod = ''
				await this.loadPageData({ showLoading: false })
				this.$refs.uToast.show({
					message: successMessage,
					type: "success",
					complete: () => {
						uni.navigateTo({
							url: '/packageBusiness/pages/index/caregiverOrder'
						})
					}
				});
			} catch (error) {
				console.error('提交预约失败', error)
				if (!error || !error.isApiError) {
					uni.showToast({ title: (error && error.message) || '预约提交失败，请稍后重试', icon: 'none' })
				}
			} finally {
				this.submitting = false
				uni.hideLoading()
			}
		},
		showToast(message) {
			this.$refs.uToast.show({ message, type: 'error' })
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
		}
	}
}
</script>

<style scoped>
::v-deep .u-toast__content__text {
	line-height: 1.4 !important;
}

.page-caregiver {
	min-height: 100vh;
	background-color: #f5f7f9;
	color: #252b31;
	--theme-color: #0b8f73;
	--theme-dark: #08725c;
	--theme-soft: #e9f5f1;
}
.page-caregiver.theme-escort {
	--theme-color: #2f66d8;
	--theme-dark: #2554b5;
	--theme-soft: #ecf2fc;
}
.state-box {
	padding: 200rpx 48rpx;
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
	font-weight: bold;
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
	height: 80rpx;
	line-height: 80rpx;
	background-color: var(--theme-color);
	color: #ffffff;
	font-size: 30rpx;
	border-radius: 12rpx;
}
.page-content {
	padding: 24rpx 28rpx;
	padding-bottom: calc(300rpx + constant(safe-area-inset-bottom));
	padding-bottom: calc(300rpx + env(safe-area-inset-bottom));
}

/* 服务切换 */
.tab-wrap {
	display: flex;
	padding: 6rpx;
	margin-bottom: 20rpx;
	background-color: #e9edf0;
	border-radius: 12rpx;
}
.tab-item {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	height: 72rpx;
	border-radius: 9rpx;
	font-size: 27rpx;
	color: #737d87;
}
.tab-item.active {
	background: #ffffff;
	color: var(--theme-color);
	font-weight: 600;
	box-shadow: 0 3rpx 12rpx rgba(31, 41, 55, 0.07);
}

/* 专属驻点 */
.service-banner {
	padding: 26rpx 28rpx;
	margin-bottom: 20rpx;
	background: #ffffff;
	border: 1rpx solid #e5eaee;
	border-radius: 14rpx;
}
.banner-head {
	display: flex;
	align-items: center;
}
.banner-icon-wrap {
	width: 68rpx;
	height: 68rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	background: var(--theme-soft);
	border-radius: 50%;
}
.banner-heading {
	flex: 1;
	min-width: 0;
	margin-left: 16rpx;
	display: flex;
	flex-direction: column;
}
.banner-title {
	font-size: 29rpx;
	font-weight: 600;
	color: #252b31;
}
.banner-station {
	margin-top: 7rpx;
	font-size: 23rpx;
	color: #858e98;
}
.banner-status {
	flex-shrink: 0;
	padding: 5rpx 12rpx;
	font-size: 21rpx;
	color: var(--theme-color);
	background: var(--theme-soft);
	border-radius: 6rpx;
}
.banner-desc {
	display: block;
	margin-top: 20rpx;
	font-size: 25rpx;
	line-height: 1.65;
	color: #69747f;
}
.banner-foot {
	display: flex;
	align-items: center;
	margin-top: 20rpx;
	padding-top: 16rpx;
	border-top: 1rpx solid #eef1f3;
	font-size: 22rpx;
	color: #8a939d;
}
.banner-foot text {
	margin-left: 8rpx;
}

/* 预约表单 */
.booking-panel {
	background: #ffffff;
	border: 1rpx solid #e5eaee;
	border-radius: 14rpx;
	overflow: hidden;
}
.form-section {
	padding: 28rpx;
}
.date-section,
.period-section {
	border-bottom: 1rpx solid #edf0f2;
}
.section-head {
	display: flex;
	align-items: center;
}
.section-heading-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}
.section-title {
	margin-left: 10rpx;
	font-size: 29rpx;
	font-weight: 600;
	color: #252b31;
}
.section-hint {
	flex-shrink: 0;
	font-size: 23rpx;
	color: #98a0a9;
}
.selected-date-text {
	font-size: 23rpx;
	color: var(--theme-color);
}

.date-scroll {
	margin-top: 24rpx;
	white-space: nowrap;
}
.date-list {
	display: flex;
	align-items: stretch;
	padding-bottom: 4rpx;
}
.date-cell {
	flex-shrink: 0;
	width: 108rpx;
	margin-right: 14rpx;
	padding: 16rpx 0;
	border-radius: 10rpx;
	background-color: #f6f8f9;
	display: flex;
	flex-direction: column;
	align-items: center;
	border: 1rpx solid #edf0f2;
	box-sizing: border-box;
}
.date-cell.active {
	background-color: var(--theme-color);
	border-color: var(--theme-color);
}
.date-cell.full {
	background-color: #f4f5f6;
	border-color: #f0f1f2;
}
.date-week {
	font-size: 22rpx;
	color: #737d87;
}
.date-cell.active .date-week {
	color: #ffffff;
}
.date-cell.full .date-week {
	color: #b0b7be;
}
.date-day {
	margin-top: 8rpx;
	font-size: 28rpx;
	font-weight: 600;
	color: #30373e;
}
.date-cell.active .date-day {
	color: #ffffff;
}
.date-cell.full .date-day {
	color: #b0b7be;
}
.date-state {
	margin-top: 8rpx;
	font-size: 20rpx;
	color: #8b959f;
}
.date-cell.active .date-state {
	color: rgba(255, 255, 255, 0.82);
}
.date-cell.full .date-state {
	color: #b0b7be;
}

.period-list {
	margin-top: 20rpx;
}
.period-card {
	min-height: 126rpx;
	padding: 22rpx 20rpx;
	margin-bottom: 16rpx;
	border-radius: 10rpx;
	background-color: #fafbfc;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border: 1rpx solid #e8edf0;
	box-sizing: border-box;
}
.period-card:last-child {
	margin-bottom: 0;
}
.period-card.active {
	background-color: var(--theme-soft);
	border-color: var(--theme-color);
}
.period-card.disabled {
	background-color: #f5f6f7;
	border-color: #eef0f2;
}
.period-info {
	flex: 1;
	min-width: 0;
}
.period-title-row {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}
.period-name {
	font-size: 27rpx;
	font-weight: 600;
	color: #30373e;
	margin-right: 14rpx;
}
.period-card.disabled .period-name {
	color: #a5adb5;
}
.period-time {
	font-size: 22rpx;
	color: var(--theme-color);
	line-height: 1.4;
}
.period-card.disabled .period-time {
	color: #b0b7be;
}
.period-sub {
	display: block;
	margin-top: 10rpx;
	font-size: 22rpx;
	line-height: 1.55;
	color: #8b959f;
}
.period-side {
	width: 72rpx;
	min-width: 72rpx;
	margin-left: 12rpx;
	display: flex;
	align-items: center;
	justify-content: flex-end;
}
.period-tag {
	font-size: 21rpx;
	color: #a0a8b0;
}
.radio-empty {
	width: 32rpx;
	height: 32rpx;
	border: 2rpx solid #ccd3d9;
	border-radius: 50%;
	box-sizing: border-box;
}
.info-tip {
	margin-top: 20rpx;
	display: flex;
	align-items: flex-start;
	border-radius: 8rpx;
	padding: 16rpx;
	background-color: #f6f8f9;
}
.info-tip-text {
	margin-left: 8rpx;
	flex: 1;
	font-size: 22rpx;
	color: #7d8791;
	line-height: 1.6;
}

.info-row {
	display: flex;
	align-items: flex-start;
	padding: 20rpx 0;
	border-bottom: 1rpx solid #f0f2f4;
}
.info-row.last {
	border-bottom: none;
	padding-bottom: 4rpx;
}
.info-label {
	width: 144rpx;
	flex-shrink: 0;
	font-size: 25rpx;
	color: #8b959f;
}
.info-value {
	flex: 1;
	min-width: 0;
	font-size: 25rpx;
	line-height: 1.55;
	color: #3c444c;
	word-break: break-word;
}
.info-value.remark {
	color: #737d87;
}

.quota-section {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20rpx;
	padding: 26rpx 28rpx;
	background: #fafbfc;
}
.quota-main {
	flex: 1;
	min-width: 0;
}
.quota-source {
	margin-top: 8rpx;
	font-size: 22rpx;
	color: #98a0a9;
	line-height: 1.5;
}
.quota-balance {
	flex-shrink: 0;
	text-align: right;
}
.quota-left {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	flex-shrink: 0;
}
.quota-minus {
	font-size: 36rpx;
	font-weight: 600;
	color: var(--theme-color);
	line-height: 1;
}
.quota-punctuation {
	font-size: 20rpx;
	font-weight: bold;
	color: #909399;
	margin: 0 10rpx
}
.quota-unit {
	font-size: 20rpx;
	font-weight: bold;
	color: #909399;
}
.quota-remain {
	font-size: 22rpx;
	color: #737d87;
}
.quota-free {
	display: block;
	margin-top: 10rpx;
	font-size: 21rpx;
	color: var(--theme-color);
}

.bottom-action {
	position: fixed;
	left: 0;
	right: 0;
	bottom: calc(50px + constant(safe-area-inset-bottom));
	bottom: calc(50px + env(safe-area-inset-bottom));
	padding: 14rpx 28rpx 16rpx;
	background-color: #ffffff;
	border-top: 1rpx solid #e9edf0;
	z-index: 99;
}
.submit-btn {
	width: 100%;
	height: 84rpx;
	line-height: 84rpx;
	background: var(--theme-color);
	color: #ffffff;
	font-size: 30rpx;
	font-weight: 600;
	border-radius: 10rpx;
	border: none;
}
.submit-btn::after {
	border: none;
}
.submit-btn[disabled] {
	opacity: 0.6;
}
.bottom-hint {
	display: block;
	margin-top: 10rpx;
	text-align: center;
	font-size: 21rpx;
	line-height: 1.4;
	color: #a0a8b0;
}
</style>
