<template>
	<page-meta :root-font-size="fontsize + 'px'"
		:page-style="showEditPopup ? 'overflow: hidden;' : 'overflow: visible;'"></page-meta>
	<view class="page-content page-home	">
		<view class="radius-15 card-top bg-white card-border card-border-gray  u-flex space-between"
			@click="routeTo('profile')">
			<view class="u-flex ">
				<view class="view-icon no-border">
					<u-icon name="account" color="#155DFC" :bold="true" size="40rpx"></u-icon>
				</view>
				<view class="view-text">
					<view class=" font-m">
						{{ archivePatient.name }}
					</view>
					<view class="font-s">
						{{ archivePatient.surgeryType }}
					</view>
				</view>
			</view>
			<view class="view-icon-circle">
				<u-icon name="arrow-right" color="#909399" size="20rpx"></u-icon>
			</view>

		</view>
		<view class="button-wrapper">
			<view class="radius-15 card-top card-bg card-blue" @click="routeTo('consultation')">
				<view class="view-icon bg-blue">
					<u-icon name="chat" color="white" :bold="true" size="40rpx"></u-icon>
				</view>
				<view class="text-white">
					<view class="white-text1">
						在线咨询
					</view>
					<view class="white-text2">
						专属医助服务
					</view>
				</view>
				<u-badge :value="userUnreadMessages" :max="99" type="error" class=""></u-badge>

			</view>
			<view class="radius-15 card-top card-bg  card-green" @click="routeTo('healthCenter')">
				<view class="view-icon">
					<u-icon name="heart" color="white" :bold="true" size="40rpx"></u-icon>
				</view>
				<view class="text-white">
					<view class="white-text1">
						健康管理中心
					</view>
					<view class="white-text2">
						全方位健康管理
					</view>
				</view>
				<u-badge :value="userHealthAlertCount" :max="99" type="error" class=""></u-badge>

			</view>

		</view>
		<view class="recheck-card">
			<view class="icon-wrap">
				<u-icon name="calendar" color="#fff" size="36"></u-icon>
			</view>
			<view class="content">
				<view class="label">复查时间</view>
				<view class="time-text">{{ recheckTime }}</view>
				<view class="tip">请提前准备复查资料，按时到院</view>
			</view>
			<view class="edit-btn" @click="openEditPopup">
				<text>编辑</text>
				<!-- <u-icon name="arrow-right" size="14" color="#d48520"></u-icon> -->
			</view>
		</view>
		<view class="" style="display:block">

			<view class="header-text">
				<view class="header-icon ">

					<text class="custom-icon custom-icon-activity icon-bold"
						style="font-size:40rpx;color:#155DFC;"></text>
					<view class="header-name font-bold font-m">
						健康数据速览
					</view>
				</view>
				<view class="font-blue font-s font-bold"  @click="routeTo('healthCenter')">
					查看健康管理中心
				</view>

			</view>


			<view class="stat-card-wrap">
				<view class="card-row">
					<!-- 最近营养记录 -->
					<view class="stat-card radius-15">
						<view class="card-head">
							<view class="icon-box blue">
								<u-icon name="heart" color="#18b566" size="30rpx"></u-icon>
							</view>
							<view class="card-title">最近营养记录</view>
						</view>
						<view class="card-value">
							{{ nutrition && nutrition.todayCalories }}kcal
						</view>
						<view class="flex-between">
							<view class="card-desc mr-10">蛋白质
								{{ nutrition && nutrition.todayProtein }}
							</view>
							<view class="card-desc">
								{{ nutrition && nutrition.latestRecord && nutrition.latestRecord.recordedAt != null ?
									formatDateTime(nutrition.latestRecord.recordedAt) : '-' }}
							</view>
						</view>
						<view class="chart-contenter">
							<view class="flex-end">
								<view class="font-s font-info">近7天</view>
							</view>
							<view class="chart-wrap">
								<qiun-data-charts v-if="calorieBarChartData.categories.length > 0" type="column"
									v-show="!showEditPopup" :canvas2d="true" :reshow="!showEditPopup"
									:chart-data="calorieBarChartData"
									:opts="getBarChartOpts(null, ['#36b37e'], calorieBarChartData.categories.length)" />
								<view v-else class="chart-empty">
									<u-icon name="file-text" size="60rpx" color="#c8c9cc"></u-icon>
									<view class="empty-text">暂无数据</view>
								</view>
							</view>
						</view>
					</view>
					<!-- 体重记录 -->
					<view class="stat-card radius-15">
						<view class="card-head">
							<view class="icon-box pink">
								<text class="custom-icon custom-icon-trending-down icon-bold"
									style="font-size:30rpx;color:#18b566;"></text>
							</view>
							<view class="card-title">体重记录</view>
						</view>
						<view class=" flex-between" style="margin-bottom: 12rpx;">
							<view class="card-value" style="margin-bottom: 0;">
								{{ monitor && monitor.weight && monitor.weight.weightKg || '' }} kg
							</view>
							<view
								style="display: flex;justify-content: flex-end;flex-direction: row;align-items: center;">
								<text>近7天</text>
								<view class="font-bold font-s"
									:class="monitor && monitor.weight && monitor.weight.changeKg > 0 ? 'font-yellow' : 'font-pink'"
									style="margin-left: 10px;">
									{{ monitor && monitor.weight && monitor.weight.changeKg !== undefined ?
										(monitor.weight.changeKg > 0 ? '+' : '') + monitor.weight.changeKg + 'kg' : '-' }}
								</view>
							</view>
						</view>
						<view class="card-desc u-flex flex-between">
							<view></view>
							<view class="card-desc">
								{{ monitor && monitor.weight && monitor.weight.recordedAt != null ?
									formatDateTime(monitor.weight.recordedAt) : '-' }}
							</view>
						</view>
						<view class="chart-contenter">
							<view class="flex-end">
								<view class="font-s font-info">近7天</view>
							</view>
							<view class="chart-wrap">
								<qiun-data-charts v-if="weightBarChartData.categories.length > 0" type="column"
									v-show="!showEditPopup" :canvas2d="true" :reshow="!showEditPopup"
									:chart-data="weightBarChartData"
									:opts="getBarChartOpts(null, ['#f6339a'], weightBarChartData.categories.length)" />
								<view v-else class="chart-empty">
									<u-icon name="file-text" size="60rpx" color="#c8c9cc"></u-icon>
									<view class="empty-text">暂无数据</view>
								</view>
							</view>
						</view>
					</view>
				</view>
				<view class="card-row">
					<!-- 血压 -->
					<view class="stat-card radius-15">
						<view class="card-head">
							<view class="icon-box green">
								<text class="custom-icon custom-icon-activity icon-bold"
									style="font-size:30rpx;color:#18b566;"></text>
							</view>
							<view class="card-title">血压</view>
						</view>
						<view class="card-value">
							{{ monitor && monitor.bloodPressure && monitor.bloodPressure.sbp !== undefined ?
								monitor.bloodPressure.sbp : '-' }}/{{ monitor && monitor.bloodPressure &&
								monitor.bloodPressure.dbp !== undefined ? monitor.bloodPressure.dbp : '-' }}
						</view>
						<view class="flex-between">
							<view class="card-desc">
								mmHg
							</view>
							<view class="card-desc">
								{{ monitor && monitor.bloodPressure && monitor.bloodPressure.recordedAt != null ?
									formatDateTime(monitor.bloodPressure.recordedAt) : '-' }}
							</view>
						</view>
						<view class="chart-contenter">
							<view class="flex-end">
								<view class="font-s font-info">近7天</view>
							</view>
							<view class="chart-wrap">
								<qiun-data-charts v-if="sbpBarChartData.categories.length > 0" type="column"
									v-show="!showEditPopup" :canvas2d="true" :reshow="!showEditPopup"
									:chart-data="sbpBarChartData"
									:opts="getBarChartOpts(null, ['#409eff'], sbpBarChartData.categories.length)" />
								<view v-else class="chart-empty">
									<u-icon name="file-text" size="60rpx" color="#c8c9cc"></u-icon>
									<view class="empty-text">暂无数据</view>
								</view>
							</view>
						</view>
					</view>
					<!-- 血糖 -->
					<view class="stat-card radius-15">
						<view class="card-head">
							<view class="icon-box green">
								<text class="custom-icon custom-icon-activity icon-bold"
									style="font-size:30rpx;color:#18b566;"></text>
							</view>
							<view class="card-title">血糖</view>
						</view>
						<view class="card-value">
							{{ monitor && monitor.bloodGlucose && monitor.bloodGlucose.value !== undefined ?
								monitor.bloodGlucose.value : '-' }}
						</view>
						<view class="flex-between">
							<view class="card-desc">
								{{ monitor && monitor.bloodGlucose && monitor.bloodGlucose.unit || '' }}
							</view>
							<view class="card-desc">
								{{ monitor && monitor.bloodGlucose && monitor.bloodGlucose.recordedAt != null ?
									formatDateTime(monitor.bloodGlucose.recordedAt) : '-' }}
							</view>
						</view>
						<view class="chart-contenter">
							<view class="flex-end">
								<view class="font-s font-info">近7天</view>
							</view>
							<view class="chart-wrap">
								<qiun-data-charts v-if="gluBarChartData && gluBarChartData.categories.length > 0"
									type="column" v-show="!showEditPopup" :canvas2d="true" :reshow="!showEditPopup"
									:chart-data="gluBarChartData"
									:opts="getBarChartOpts(null, ['#ff9500'], gluBarChartData.categories.length)" />
								<view v-else class="chart-empty">
									<u-icon name="file-text" size="60rpx" color="#c8c9cc"></u-icon>
									<view class="empty-text">暂无数据</view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>



		</view>
		<view class="header-text">
			<view class="header-icon ">

				<u-icon name="account" color="#155DFC" :bold="true" size="40rpx"></u-icon>
				<view class="header-name font-bold font-m">
					我的私人医生团队
				</view>
			</view>

		</view>
		<view class="my-team bg-white radius-15 card-top card-border card-border-gray">
			<view class="team-icon view-icon">
				<text class="custom-icon custom-icon-stethoscope icon-bold" style="font-size:90rpx;color:white;"></text>
			</view>

			<view class="team-content">
				<view class="font-bold text-center">{{ advisorCard.name }}</view>
				<view class="my-badge-center">
					<u-tag :text="advisorCard.departmentName" type="primary" size="mini" plain></u-tag>
					<u-tag :text="advisorCard.title" type="primary" size="mini" plain></u-tag>
					<!-- <u-tag bgColor="#faf5ff" color="#b110fa" borderColor="#faf5ff" :text="advisorCard.title"  size="mini" plain
						plainFill></u-tag> -->

				</view>
				<view class=" text-center font-info font-s">{{ advisorCard.hospitalName }}</view>
				<view class="radius-15 bg-gray gray-content">
					<view class="sub-title font-bold font-s margin-bottom-1 margin-top-1">
						<view class="sub-title-line"></view>
						专业擅长
					</view>
					<view class=" font-info font-s">

						{{ advisorCard.bio }}
					</view>
					<view class="sub-title font-bold font-s  margin-bottom-1 margin-top-1">
						<view class="sub-title-line"></view>
						个人简介
					</view>
					<view class=" font-info font-s">
						{{ advisorCard.specialty }}

					</view>
				</view>

			</view>
		</view>
		<medical-record @loaded="onArchiveLoaded"></medical-record>

		<view v-if="!escort || !escort.activeBooking">
			<view class="header-text">
				<view class="header-icon ">
					<text class="custom-icon custom-icon-user-check icon-bold"
						style="font-size:40rpx;color:#155DFC;"></text>
					<view class="header-name font-bold font-m">
						陪诊师申请
					</view>
				</view>
				<view class="u-flex align-center">
					<view class="badge-bg  badge-blue-bg margin-right-1">
						剩余次数：{{ escort.escortCount }}次
					</view>
					<view class="font-blue font-s font-bold">
						上门服务
					</view>
				</view>

			</view>
			<view class="radius-15 card-top bg-white card-border card-border-gray  u-flex space-between"
				@click="routeTo('caregiverApply')">
				<view class="view-icon bg-blue-dark margin-right-10">
					<text class="custom-icon custom-icon-shield icon-bold" style="font-size:40rpx;color:white;"></text>
				</view>
				<view>

					<view class="view-text">
						<view class=" font-m font-bold">
							陪诊师上门服务
						</view>
						<view class="font-xs margin-15 margin-right-10 ">

							术后康复专项指导 · 居家生活护理 · 24h全天候陪伴
						</view>
					</view>
					<view class="badge-bg  badge-blue-bg flex-center">
						<u-icon name="account" color="#155DFC" :bold="true" size="30rpx"
							class="margin-right-5"></u-icon>
						1对1驻点·仅需预约时间
					</view>
				</view>
				<view class="">
					<u-icon name="arrow-right" color="#909399" size="20rpx"></u-icon>
				</view>

			</view>

		</view>
		<view v-else>
			<view class="header-text">
				<view class="header-icon ">
					<text class="custom-icon custom-icon-user-check icon-bold"
						style="font-size:40rpx;color:#155DFC;"></text>
					<view class="header-name font-bold font-m">
						当前陪诊服务
					</view>

				</view>
				<view class="u-flex align-center">
					<view class="badge-bg  badge-blue-bg  margin-right-10">
						剩余次数：{{ escort.escortCount }}次
					</view>
					<view class="font-blue font-s font-bold">
						执行中
					</view>
				</view>
			</view>

			<view class="staff-card radius-15 card-top bg-white card-border card-border-gray "
				@click="routeTo('caregiverOrder')">
				<view v-if="escort.activeBooking.caregiverInfo.avatar" class="avatar-wrap">
					<image class="avatar" :src="escort.activeBooking.caregiverInfo.avatar" mode="aspectFill"></image>
				</view>
				<view v-else class="avatar-wrap avatar-icon">
					<u-icon name="account" color="#fff" size="40rpx"></u-icon>
				</view>
				<view class="info-wrap">
					<view class="font-m font-bold">照护师: {{ escort.activeBooking.caregiverInfo.name }}</view>
					<view class="time-row">
						<u-icon name="clock" color="#08b852" size="30rpx"></u-icon>
						<text>首日: {{ escort.activeBooking.caregiverInfo.date
							}}{{ getPeriodText(escort.activeBooking.caregiverInfo.period) }}</text>
						<text v-if="escort.activeBooking.caregiverInfo.serviceType == 'HOME_ASSIST'">上门</text>
						<text v-else>门诊陪诊</text>
					</view>
					<view class="tag">
						<u-icon name="checkmark-circle" color="#08b852" size="26rpx"></u-icon>
						<text>专业级保障中</text>
					</view>
				</view>
				<u-icon name="arrow-right" color="#999" size="34rpx"></u-icon>
			</view>

		</view>

		<view class="header-text">
			<view class="header-icon ">
				<u-icon name="heart" color="#fb2c36" :bold="true" size="40rpx"></u-icon>
				<view class="header-name font-bold font-m">
					术后健康知识库
				</view>
			</view>
			<view class="font-blue font-s font-bold" @click="showNotice = true">
				告知书
			</view>
		</view>
		<view v-for="item in articles" :key="item.id"
			class="my-article bg-white radius-15 card-border card-border-gray">
			<view class="u-flex align-center">
				<view class="img-wrapper">

					<image v-if="item.coverUrl" class="img-inner" :src="imgSrc(item.coverUrl)"
						:mode="item.coverUrl ? 'aspectFit' : 'aspectFill'" @error="onImgError($event, item)">
					</image>
					<view v-else class=" img-empty">
						<u-icon name="photo" color="#b8c2d5" size="30"></u-icon>
						<text class="font-info">暂无图片</text>
					</view>
				</view>

				<view class="img-text" style="flex: 1; min-width: 0; margin-left:20rpx;">
					<view>
						<u-tag v-if="item.surgeryType" bgColor="#fef2f2" color="#fb2c36" borderColor="#fef2f2"
							:text="item.surgeryType" size="mini" plain-fill></u-tag>
					</view>
					<view class="font-bold font-s" style="margin: 10rpx 0;">
						{{ item.title || '-' }}
					</view>
					<view class="font-info font-s article-desc">
						{{ item.content || '' }}
					</view>
				</view>
			</view>
		</view>
		<view class="my-article bg-white radius-15 card-border card-border-gray">
			<view class="u-flex align-center">
				<view class="img-wrapper">
					<view class="view-icon bg-blue-dark margin-right-10">

						<u-icon name="heart" color="white" :bold="true" size="60rpx"></u-icon>
					</view>

				</view>

				<view @click="routeTo('dietPlan')" class="img-text" style="flex: 1; min-width: 0; margin-left:20rpx;">
					<view>

						<u-tag bgColor="#e3fcef" color="#009966" borderColor="#d0fae5" text="饮食六餐" size="mini"
							plain-fill></u-tag>
					</view>
					<view class="font-bold font-s" style="margin: 10rpx 0;">
						术后康复饮食六餐指南
					</view>
					<view class="font-info font-s article-desc">
						按早餐、上午加餐、午餐、下午加餐、晚餐、睡前加餐查看文字、图片与视频指导。
					</view>
					<view class="flex-start mb-10">
						<view>查看六餐Tab</view>
						<u-icon name="arrow-right" color="#007a55" size="20rpx"></u-icon>

					</view>
				</view>
			</view>
		</view>


		<!-- 告知书弹窗 -->
		<view class="notice-mask" v-if="showNotice" @click.self="showNotice = false">
			<view class="notice-card">
				<!-- 头部 -->
				<view class="notice-header">
					<view class="header-left">
						<view class="header-title-wrap">
							<view class="main-title">{{ getMeInformedConsent.title }}</view>
							<view class="sub-title">针对【{{ getMeInformedConsent.surgeryType }}】定制·临床康复指导</view>
						</view>
					</view>
					<view class="close-btn" @click="showNotice = false">×</view>
				</view>

				<!-- 顶部提示 -->
				<view class="tip-block">
					<text class="tip-icon">!</text>
					<text class="tip-text">重要提示：术后康复期请务必遵循主管医生与康复团队指导。如出现突发急性症状，请立即就近就医或联系在线医生。</text>
				</view>

				<!-- 章节1 -->
				<view class="section-block">
					<view class="section-title">
						<view class="blue-line"></view>
						<text>注意事项</text>
					</view>
					<view class="section-list">
						<view>
							{{ getMeInformedConsent.content }}
						</view>
					</view>
				</view>

				<!-- 底部来源 -->

				<!-- 确认按钮 -->
				<view class="confirm-btn" @click="MeInformedConsentByIdConfirm()">
					<text>我已阅读并知晓</text>
				</view>
			</view>
		</view>
		<view class="mask" v-if="showEditPopup" @click="handleClose" @touchmove.stop.prevent="preventPopupScroll">
			<view class="popup" @click.stop @touchmove.stop.prevent="preventPopupScroll">
				<view class="popup-header">
					<view class="title">编辑复查时间</view>
					<view class="desc">无复查安排时请填写“无”</view>
					<view class="close-btn" @click="handleClose">×</view>
				</view>

				<view class="form-item">
					<view class="form-label">复查时间 *</view>
					<view class="row-two">
						<!-- 日期 -->
						<view class="col">
							<picker mode="date" :value="dateVal" @change="onDateChange">
								<view class="input-box">
									{{ dateVal || '选择日期' }}
								</view>
							</picker>
						</view>
						<!-- 时段下拉 -->
						<view class="col">
							<picker mode="selector" :range="periodList" :value="periodIndex" @change="onPeriodChange">
								<view class="input-box">
									{{ periodList[periodIndex] }}
								</view>
							</picker>
						</view>
					</view>
					<view class="tip-row">
						<text class="tip-text">如暂无复查安排，点击右侧按钮填入“无”。</text>
						<text class="btn-empty" @click="setNoRecheck">无复查安排</text>
					</view>
				</view>

				<view class="footer">
					<button class="btn-cancel" @click="handleClose">取消</button>
					<button class="btn-save" @click="handleSave">保存</button>
				</view>
			</view>
		</view>
		<myTabbar :current="0"></myTabbar>


	</view>

</template>


<script>
import {
	getMeHomeApi,
	getMeInformedConsentApi,
	getAppArticlesApi,
	postMeInformedConsentByIdConfirmApi,
	getNotificationsUnreadSummaryApi,
	getMeEscortCaregiversApi,
	getHospitalPatientsByIdHealthDetailApi,
	getMeHealthRecordsApi,
	getMeWeightRecordsApi,
	getrecheckTime,
	putrecheckTime
} from '@/api/frontApikit.js'

import myTabbar from '@/components/myTabbar.vue'
import medicalRecord from '@/packageBusiness/pages/index/medicalRecord.vue'



export default {
	options: {
		styleIsolation: 'shared' // 解除小程序样式隔离，允许穿透样式生效
	},
	components: {
		myTabbar,
		medicalRecord
	},
	data() {
		return {
			defaultSvg: 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'200\' viewBox=\'0 0 300 200\'%3E%3Crect fill=\'%23f5f5f5\' width=\'300\' height=\'200\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' fill=\'%23999\' font-size=\'18\' text-anchor=\'middle\' dy=\'.3em\'%3E暂无图片%3C/text%3E%3C/svg%3E',
			pendingReply: 0, // 待回复数量
			doctorMentionCount: 0, // 医生提及数
			doctorNoteCount: 0, // 医生备注数
			systemUnreadCount: 0, // 系统未读数
			userHealthAlertCount: 0, // 用户健康预警数
			userUnreadMessages: 0, // 用户未读消息数
			id: '',
			archivePatient: {},
			showNotice: false,
			caregiverOption: {},
			bgTextStyle: 'dark',
			scrollTop: '200rpx',
			bgColor: '#ff0000',
			bgColorTop: '#00ff00',
			bgColorBottom: '#0000ff',
			nbTitle: '标题',
			nbLoading: false,
			nbFrontColor: '#000000',
			nbBackgroundColor: '#ffffff',
			fontsize: 12,
			activeTab: 0,
			advisorCard: {},
			consentPending: {},
			escort: {},
			monitor: {},
			postopDays: {},
			articles: [],
			nutrition: {},
			getMeInformedConsent: {},
			informedConsentId: "",
			nutritionData: {},
			nutritionRemark: '',
			weightList: [],
			weightLatest: null,
			weightChangeKg: 0,
			weightRemark: '',
			weightChangeClass: '',
			bpData: {},
			bpRemark: '',
			glucoseData: {},
			glucoseRemark: '',
			glucoseTag: '',

			nutList: [],
			bpList: [],
			gluList: [],
			recheckTime: '',
			showEditPopup: false,
			dateVal: '',
			periodIndex: 0,
			periodList: ['上午', '下午', '整天']
		};
	},

	onShow() {


	},
	onLoad(options) {
		const userInfo = this.readCurrentUser()
		this.id = userInfo.userId
		this.getData()
		this.getMeInformedConsentApi()
		this.getAppArticlesApi()
		this.getNotificationsUnreadSummary()
		this.fetchChartData()
		this.feachRecheckTime()

		// 1.先判断 data 是否存在，并且不是字符串"undefined"
		if (options.data && options.data !== "undefined") {
			try {
				const raw = decodeURIComponent(options.data)
				const obj = JSON.parse(raw);

				if (obj.dataName) {
					this.caregiverOption = obj
				}
			} catch (e) {
				console.error('JSON解析失败', e)
			}
		}



	},
	computed: {
		// 体重
		weightBarChartData() {
			const records = [...this.weightList].reverse()
			return {
				categories: records.map(item => this.formatDate(item.recordDate, 'MM/DD')),
				series: [{
					name: '体重',
					data: records.map(item => {
						const val = Number(item.weightKg)
						return Number.isNaN(val) ? 0 : Number(val.toFixed(1))
					})
				}]
			}
		},
		weightAxis() {
			const values = this.weightList.map(item => Number(item.weightKg || 0))
			return this.calcAxis(values, 'kg')
		},

		// 热量
		calorieBarChartData() {
			const records = [...this.nutList].reverse()
			const chartData = {
				categories: records.map(item => this.formatDate(item.recordDate, 'MM/DD')),
				series: [{
					name: '热量',
					data: records.map(item => {
						const m = this.safeParse(item.metricsJson, {})
						return Number(m.calories || 0)
					})
				}]
			}
			console.log('calorieBarChartData', chartData)
			return chartData
		},
		calorieAxis() {
			const values = this.nutList.map(item => {
				const m = this.safeParse(item.metricsJson, {})
				return Number(m.calories || 0)
			})
			console.log(values)
			return this.calcAxis(values, 'kcal')
		},

		// 收缩压
		sbpBarChartData() {
			const records = [...this.bpList].reverse()
			return {
				categories: records.map(item => this.formatDate(item.recordDate, 'MM/DD')),
				series: [{
					name: '收缩压',
					data: records.map(item => {
						const m = this.safeParse(item.metricsJson, {})
						return Number(m.systolic || 0)
					})
				}]
			}
		},
		sbpAxis() {
			const values = this.bpList.map(item => {
				const m = this.safeParse(item.metricsJson, {})
				return Number(m.systolic || 0)
			})
			return this.calcAxis(values, 'mmHg')
		},

		// 舒张压
		dbpBarChartData() {
			const records = [...this.bpList].reverse()
			return {
				categories: records.map(item => this.formatDate(item.recordDate, 'MM/DD')),
				series: [{
					name: '舒张压',
					data: records.map(item => {
						const m = this.safeParse(item.metricsJson, {})
						return Number(m.diastolic || 0)
					})
				}]
			}
		},
		dbpAxis() {
			const values = this.bpList.map(item => {
				const m = this.safeParse(item.metricsJson, {})
				return Number(m.diastolic || 0)
			})
			return this.calcAxis(values, 'mmHg')
		},

		gluBarChartData() {
			const records = [...this.gluList].reverse()
			return {
				categories: records.map(item => this.formatDate(item.recordDate, 'MM/DD')),
				series: [{
					name: '血糖',
					data: records.map(item => {
						const m = this.safeParse(item.metricsJson, {})
						const val = Number(m.mmolL || 0)
						return Number.isNaN(val) ? 0 : Number(val.toFixed(1))
					})
				}]
			}
		},
		gluAxis() {
			const values = this.gluList.map(item => {
				const m = this.safeParse(item.metricsJson, {})
				return Number(m.mmolL || 0)
			})
			return this.calcAxis(values, 'mmol/L')
		},
	},

	methods: {

		formatDateTime(isoStr) {
			if (!isoStr) return '-'
			const target = new Date(isoStr)
			const now = new Date()

			// 清零时分秒，只比较日期
			const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate())
			const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
			const yesterdayDay = new Date(todayDay.getTime() - 24 * 60 * 60 * 1000)

			const hh = String(target.getHours()).padStart(2, '0')
			const mm = String(target.getMinutes()).padStart(2, '0')
			const timeStr = `${hh}:${mm}`

			if (targetDay.getTime() === todayDay.getTime()) {
				return `今天 ${timeStr}`
			} else if (targetDay.getTime() === yesterdayDay.getTime()) {
				return `昨天 ${timeStr}`
			} else {
				const month = String(target.getMonth() + 1).padStart(2, '0')
				const day = String(target.getDate()).padStart(2, '0')
				return `${month}-${day} ${timeStr}`
			}
		},
		parseRecheckTime() {
			const val = this.recheckTime
			if (!val || val === '无') {
				this.dateVal = ''
				this.periodIndex = 0
				return
			}
			const match = val.match(/^(\d{4}-\d{2}-\d{2})\s+(上午|下午|整天)$/)
			if (match) {
				this.dateVal = match[1]
				this.periodIndex = this.periodList.indexOf(match[2])
				if (this.periodIndex === -1) this.periodIndex = 0
			} else {
				this.dateVal = ''
				this.periodIndex = 0
			}
		},
		onDateChange(e) {
			this.dateVal = e.detail.value
		},
		onPeriodChange(e) {
			this.periodIndex = e.detail.value
		},
		setNoRecheck() {
			this.dateVal = ''
			this.periodIndex = 0
		},
		openEditPopup() {
			this.parseRecheckTime()
			this.showEditPopup = true
		},
		handleClose() {
			this.showEditPopup = false
		},
		preventPopupScroll() { },
		async handleSave() {
			let result = '无'
			if (this.dateVal) {
				result = `${this.dateVal} ${this.periodList[this.periodIndex]}`
			}

			try {
				const res = await putrecheckTime({ recheckTime: result })
				this.recheckTime = res.recheckTime
				uni.showToast({
					title: '修改成功！',
					icon: 'success'
				})
				this.handleClose()
			} catch (err) {
				console.error('修改复查时间请求失败', err)
			}
		},

		async feachRecheckTime() {
			try {
				const res = await getrecheckTime({})
				this.recheckTime = res.recheckTime
			} catch (err) {
				console.error('健康指标请求失败', err)
			}
		},

		filterLast7Days(list, dateKey = 'recordDate', getValueFn) {
			if (typeof getValueFn !== 'function') {
				getValueFn = () => true
			}

			// 连续 7 个自然日：今天 + 之前 6 天
			const today = new Date()
			today.setHours(0, 0, 0, 0)
			const startDate = new Date(today)
			startDate.setDate(startDate.getDate() - 6)
			const pad = num => String(num).padStart(2, '0')
			const formatDayKey = date => date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
			const startDayKey = formatDayKey(startDate)
			const endDayKey = formatDayKey(today)

			const validList = list.filter(item => {
				const rawDate = item[dateKey]
				if (!rawDate) return false
				// recordDate 可能是 yyyy-MM-dd，也可能带时间；只取日期部分比较
				const dayKey = String(rawDate).split('T')[0].split(' ')[0].replace(/\//g, '-')
				if (!dayKey || dayKey < startDayKey || dayKey > endDayKey) return false

				const metrics = this.safeParse(item.metricsJson, {})
				const val = getValueFn(item, metrics)
				// 只剔除 null / undefined / 空字符串；合法数字（包含 0）保留
				return val != null && val !== '' && !isNaN(Number(val))
			})

			// 区间内同一天已由 uniqueByDay 去重；按日期倒序返回，图表中再反转
			return validList.sort((a, b) => new Date(b[dateKey]) - new Date(a[dateKey]))
		},

		formatDate(val, fmt = 'MM/DD') {
			if (!val) return ''
			const d = new Date(val)
			if (isNaN(d.getTime())) return ''

			const month = String(d.getMonth() + 1).padStart(2, '0')
			const day = String(d.getDate()).padStart(2, '0')

			if (fmt === 'MM/DD') {
				return `${month}/${day}`
			}
			// 后续要别的格式可以在这里扩展
			return `${month}/${day}`
		},
		// 通用计算坐标轴，和你 chartAxis 逻辑保持一致
		calcAxis(values, unit = '') {
			if (!values.length) {
				return { min: 0, max: 100, step: 20, unit }
			}
			const minValue = Math.min.apply(null, values)
			const maxValue = Math.max.apply(null, values)
			const rawSpan = Math.max(maxValue - minValue, 1)
			const span = Math.max(rawSpan * 1.25, 1.5)
			const magnitude = Math.pow(10, Math.floor(Math.log(span / 4) / Math.LN10))
			const residual = span / 4 / magnitude
			let niceStep = magnitude
			if (residual > 5) niceStep = 10 * magnitude
			else if (residual > 2) niceStep = 5 * magnitude
			else if (residual > 1) niceStep = 2 * magnitude

			return {
				min: Math.floor((minValue - (span - rawSpan) / 2) / niceStep) * niceStep,
				max: Math.ceil((maxValue + (span - rawSpan) / 2) / niceStep) * niceStep,
				step: niceStep,
				unit
			}
		},
		// 统一柱状图 opts，和你原有样式保持一致
		// 根据有效柱子数量动态计算柱宽（px）：数量越少柱子越宽，限制在 12~40
		calcBarWidth(categoryLen = 0) {
			const count = Math.max(1, Math.min(7, Number(categoryLen) || 1))
			return Math.max(12, Math.min(40, Math.round(60 / count)))
		},
		getBarChartOpts(axis, color, categoryLen = 0) {
			const barWidth = this.calcBarWidth(categoryLen)
			return {
				color,
				padding: [10, 0, 10, 0],
				enableScroll: false,
				legend: { show: false },
				dataLabel: false,
				xAxis: {
					disabled: true,
					disableGrid: true,
					axisLine: false,
					axisLineColor: '#999',
					fontSize: 12,
					fontColor: '#333',
					gridColor: '#ddd',
					gridType: 'solid'
				},
				yAxis: {
					disabled: true,
					disableGrid: true,
					gridType: 'dash',
					dashLength: 4,
					gridColor: '#cccccc',
					axisLine: true,
					axisLineColor: '#999',
					fontSize: 11,
					fontColor: '#333',
					splitNumber: 4,
					min: axis?.min ?? 0,
					max: axis?.max ?? 100,
					unit: axis?.unit ?? ''
				},
				extra: {
					column: {
						width: barWidth,
						barBorderRadius: [10, 10, 0, 0] //  柱子圆角
					},
					bar: {
						width: 16,
						barBorderRadius: [6, 6, 0, 0]
					},
					tooltip: {
						showCategory: true
					}
				}
			}
		},

		// 安全解析
		safeParse(str, defaultValue = {}) {
			if (!str || typeof str !== 'string') return defaultValue
			try {
				return JSON.parse(str)
			} catch (e) {
				console.warn('json parse error:', str, e)
				return defaultValue
			}
		},

		/**
		 * 按日期去重：同一天只保留 updateTime 最新的一条
		 * @param {Array} list 原始记录列表
		 * @returns {Array} 去重后，按时间降序
		 */
		uniqueByDay(list) {
			const map = new Map()
			for (const item of list) {
				// 只取日期部分（yyyy-MM-dd）作为 key
				const dayKey = (item.recordDate || '').split('T')[0]
				if (!dayKey) continue
				// 没有，或者当前这条更新，则替换
				if (!map.has(dayKey) || new Date(item.updateTime) > new Date(map.get(dayKey).updateTime)) {
					map.set(dayKey, item)
				}
			}
			// 转回数组，再整体降序
			return Array.from(map.values()).sort((a, b) => new Date(b.recordDate) - new Date(a.recordDate))
		},

		async fetchChartData() {
			try {
				// 1. 营养 NUTRITION
				const nutritionRes = await getMeHealthRecordsApi({ type: 'NUTRITION' })
				const nutListAll = nutritionRes || []
				const nutList = this.uniqueByDay(nutListAll)
				const latestNut = nutList[0] || {}


				const mNut = this.safeParse(latestNut.metricsJson) || {}
				// mNut = this.safeParse(mNut)
				console.log(66666666666, mNut)

				this.nutritionData = {
					calories: mNut.calories,
					protein: mNut.protein,
					fat: mNut.fat,
					carb: mNut.carb,
					createTime: latestNut.createTime
				}
				//console.log(44343353, this.nutritionData )

				this.nutList = this.filterLast7Days(nutList, 'recordDate', (item, metrics) => metrics.calories)



				// 简单算蛋白质占比（calories 为 0 防止除 0）
				if (mNut.calories > 0) {
					const pct = Math.round((mNut.protein * 4 / mNut.calories) * 100)
					this.nutritionData.proteinPct = pct
				} else {
					this.nutritionData.proteinPct = '-'
				}
				this.nutritionRemark = '整体平稳 +6.8%' // 后续可改成后端返回评估文本

				// 2. 体重 7d
				const weightRes = await getMeWeightRecordsApi({ range: '7d' })

				const weightList = this.uniqueByDay(weightRes || [])

				this.weightList = this.filterLast7Days(weightList, 'recordDate', item => item.weightKg)
				if (this.weightList.length > 0) {
					this.weightLatest = this.weightList[0]

					if (this.weightChangeKg < 0) {
						this.weightRemark = `近7天 ${this.weightChangeKg} kg`
						this.weightChangeClass = 'pink-text'
					} else if (this.weightChangeKg > 0) {
						this.weightRemark = `近7天 +${this.weightChangeKg} kg`
						this.weightChangeClass = 'yellow-text'
					} else {
						this.weightRemark = '近7天 无变化'
						this.weightChangeClass = 'gray-text'
					}
				}

				// 3. 血压 BLOOD_PRESSURE
				const bpRes = await getMeHealthRecordsApi({ type: 'BLOOD_PRESSURE' })
				const bpList = this.uniqueByDay(bpRes || [])

				this.bpList = this.filterLast7Days(bpList, 'recordDate', (item, metrics) => metrics.systolic)

				const latestBp = bpList[0] || {}
				const mBp = latestBp.metricsJson || {}
				this.bpData = {
					systolic: mBp.systolic,
					diastolic: mBp.diastolic,
					recordDate: latestBp.recordDate
				}
				this.bpRemark = '整体在目标范围内'

				// 4. 血糖 BLOOD_GLUCOSE
				const gluRes = await getMeHealthRecordsApi({ type: 'BLOOD_GLUCOSE' })

				const gluList = this.uniqueByDay(gluRes || [])
				console.log(3333333, gluList)
				this.gluList = this.filterLast7Days(gluList, 'recordDate', (item, metrics) => metrics.mmolL)
				console.log(44444444, this.gluList)

				const latestGlu = gluList[0] || {}
				const mGlu = latestGlu.metricsJson || {}
				this.glucoseData = {
					mmolL: mGlu.mmolL,
					recordDate: latestGlu.recordDate
				}
				this.glucoseTag = '空腹'
				this.glucoseRemark = '持续下降，控制良好'
			} catch (err) {
				console.error('健康指标请求失败', err)
			}
		},

		imgSrc(url) {
			return url
		},
		onImgError(e, item) {
			console.log(e)
			console.log(item)

			console.log('图片加载失败', e.detail.errMsg, item.coverUrl)
			// 加载失败强制替换为默认svg
			item.coverUrl = ''
		},
		onArchiveLoaded(basic) {
			this.archivePatient = basic || {}
		},
		getCheckInStatusText(status) {
			const map = {
				PENDING: '今日提醒待完成',
				TAKEN: '今日已打卡完成'
			}
			return map[status] || status
		},

		async getNotificationsUnreadSummary() {
			try {
				const result = await getNotificationsUnreadSummaryApi({})
				console.log('未读消息', result)
				this.doctorMentionCount = result.doctorMentionCount //医生提及数
				this.doctorNoteCount = result.doctorNoteCount //医生备注数
				this.systemUnreadCount = result.systemUnreadCount //系统未读数
				this.userHealthAlertCount = result.userHealthAlertCount //用户健康预警数
				this.userUnreadMessages = result.userUnreadMessages //用户未读消息数

			} catch (e) {
				console.log('getList报错：', e)
			}
		},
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
		getPeriodText(val) {
			const map = {
				MORNING: '上午',
				AFTERNOON: '下午'
			}
			return map[val] || val
		},

		// 舒张压 60~90 → 0~100
		getDbpPercent(val) {
			let pct = (val - 60) / 30 * 100
			// 限制 0-100，防止超标
			return Math.max(0, Math.min(100, pct))
		},
		// 收缩压 90~140 → 0~100
		getSbpPercent(val) {
			let pct = (val - 90) / 50 * 100
			return Math.max(0, Math.min(100, pct))
		},
		getWeightPercent(changeVal) {
			// 区间：-5 ~ +5
			const min = -5
			const max = 5
			let pct = ((changeVal - min) / (max - min)) * 100
			return Math.max(0, Math.min(100, pct))
		},
		getWeightColor(val) {
			if (val > 0) {
				return '#fdc700' // 上涨黄色
			} else {
				return '#f6339a' // 下降粉色
			}
		},
		// 患者首页聚合（术后天数/顾问名片/健康监测/陪诊/待确认告知书）
		async getData() {
			try {
				if (!this.id) {
					console.warn('id为空，跳过请求')
					return
				}
				const data = await getMeHomeApi({
					id: this.id
				})
				// console.log(' 患者首页聚合（术后天数/顾问名片/健康监测/陪诊/待确认告知书）', data)

				// console.log('待确认告知书', data.consentPending)

				// console.log('术后天数', data.postopDays)
				this.postopDays = data.postopDays ?? null
				this.advisorCard = data.advisorCard || {}
				this.consentPending = data.consentPending || {}
				this.escort = data.escort || {}
				this.monitor = data.monitor || {}
				this.nutrition = this.monitor.nutrition || {}
				//console.log('consentPending11111111111111', this.consentPending)
			} catch (e) {
				console.log('报错：', e)
			}
		},
		// 我的告知书列表（按术式匹配，含已确认标记）
		async getMeInformedConsentApi() {
			try {
				if (!this.id) {
					console.warn('id为空，跳过请求')
					return
				}
				const getMeInformedConsent = await getMeInformedConsentApi({
					id: this.id
				})
				this.getMeInformedConsent = getMeInformedConsent[0]
				// console.log('告知书', this.getMeInformedConsent);
				this.informedConsentId = this.getMeInformedConsent.id
			} catch (e) {
				console.log('报错：', e)
			}
		},
		// 确认告知书
		async MeInformedConsentByIdConfirm() {

			try {
				if (!this.informedConsentId) {
					console.warn('id为空，跳过请求')
					return
				}
				await postMeInformedConsentByIdConfirmApi({
					id: this.informedConsentId
				})
				this.showNotice = false
			} catch (e) {
				console.log('报错：', e)
			}
		},
		// 资讯/健康文章/心理健康内容（C端公开，按科室+术式）
		async getAppArticlesApi() {
			try {
				const res = await getAppArticlesApi()
				const list = res.list || []
				// 先过滤：未删除、启用
				const validList = list.filter(item =>
					item.deleted === 0 &&
					item.enabled === 1
				)
				// 区分 HOME 和其他
				const homeItem = validList.find(item => item.position === 'HOME')
				const others = validList.filter(item => item.position !== 'HOME')

				let result = []
				if (homeItem) {
					result.push(homeItem)
				}
				// 剩下的补足，总共最多 3 条
				result = [...result, ...others].slice(0, 3)

				this.firstArticle = result[0] ?? null
				this.articles = result
			} catch (e) {
				console.log('报错：', e)
			}
		},
		// 个人健康档案 我的健康档案（基本信息+肿瘤标志物/血常规/肝功能 records+historyTrend）

		routeTo(res) {
			console.log(res)
			const data = {
				id: this.escort.dedicatedCaregiverId
			}
			console.log(this.escort)
			let routeUrl = "/packageBusiness/pages/index/" + res + `?data=` + encodeURIComponent(JSON.stringify(data))
			this.$safeJump(routeUrl)
		},
	},


};
</script>

<style scoped>
.img-empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10rpx;
	font-size: 24rpx;
	color: #666;
	/* border: 2px solid #e5e7eb; */
	margin: 20rpx 0;
	border-radius: 10rpx;
	padding: 10rpx;
}

.font-pink {
	color: #f6339a;
}

.font-yellow {
	color: #fdc700;
}


.staff-card {
	display: flex;
	align-items: center;
	padding: 36rpx 32rpx;
	background: #ffffff;
	border-radius: 40rpx;
	background-image: radial-gradient(circle at 95% 10%, #ecfcf0 0%, transparent 40%);

}

.staff-card .avatar {
	width: 140rpx;
	height: 140rpx;
	border-radius: 28rpx;
	margin-right: 28rpx;
}

.staff-card .info-wrap {
	flex: 1;
}

.staff-card .name-row {
	font-size: 42rpx;
	font-weight: bold;
	color: #111;
	margin-bottom: 12rpx;
}

.staff-card .time-row {
	display: flex;
	align-items: center;
	justify-content: flex-start;
	gap: 5px;
	font-size: 25rpx;
	color: #089944;
	margin: 16rpx 0;
}

.staff-card .tag {
	display: flex;
	align-items: center;
	background: #ecfcf0;
	color: #089944;
	font-size: 28rpx;
	padding: 12rpx 20rpx;
	border-radius: 16rpx;
	width: fit-content;
}

.page-home {
	overflow-x: hidden;
}

.page-home .view-icon {
	padding: 10px;
	border-radius: 15px;
	float: left;
}

.bg-chart .font-info {
	margin: 6px auto;
}

.my-article {
	padding: 20rpx;
	margin: 20rpx auto;
}

.bg-chart .bg-pink,
.bg-chart .bg-yellow {
	padding: 20rpx;
	margin: 20rpx auto;
}

.chart-title .header-icon {
	justify-content: start;
	margin: 10rpx auto;
}

.chart-content {
	display: flex;
	justify-content: space-between;
	flex-wrap: nowrap;
	align-items: start;
	margin: 10px 0;


}

.chart-content .chart-item {
	width: calc(50% - 10px);
}

.chart-content .space-between {
	margin: 10px auto;
}

.bg-chart {
	margin: 30rpx auto;
	padding: 30rpx;
}

.my-badge-center {
	display: flex;
	justify-content: center;
	flex-wrap: nowrap;
	align-items: center;
	margin: 10px 0;


}

.my-badge-center ::v-deep .u-transition {
	margin-right: 6px !important;
}

.my-badge {

	margin: 10px 0;


}

.badge-item {
	display: flex;
	justify-content: space-between;
	flex-wrap: nowrap;
	align-items: center;
	margin-bottom: 20rpx;
}

.my-badge ::v-deep .u-transition {
	margin-right: 6px !important;
}

.team-content {
	margin-top: 60rpx;
	width: 100%;
}

.my-team {
	position: relative;
	margin-top: 90rpx;
	background-color: white;
}

.team-icon.view-icon {
	background-color: #155dfc;
	border: 3px solid white;
	position: absolute;
	left: 50%;
	top: 0;
	transform: translate(-50%, -50%);
}

.card-green .view-icon {
	background-color: #33b865;
}

.card-blue .view-icon {
	background-color: #447dfd;
}

.card-green {
	background-color: #00a63e;
}

.card-blue {
	background-color: #155dfc;
	margin-right: 10px;
}

.button-wrapper {
	margin: 30rpx 0;
	display: flex;
	justify-content: space-between;
	flex-wrap: nowrap;
	align-items: center;
}

.view-icon-circle {
	border-radius: 100%;
	background-color: #f9fafb;
	width: 20rpx;
	height: 20rpx;
	padding: 16rpx;
}

.my-article {
	padding: 24rpx;
}

.img-wrapper {
	overflow: hidden;
	width: 150rpx;
	height: 150rpx;
	border-radius: 20rpx;
	margin-right: 10px;
	position: relative;
	flex-shrink: 0;


}

.img-wrapper .img-inner {
	width: 100%;
	height: 100%;
	max-height: 100%;
	position: absolute;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
}

.img-text {
	width: calc(100% - 160rpx);
	flex: 1;
}

.img-text ::v-deep .u-tag--mini {
	width: fit-content;
}

.health-archive {
	position: relative;
	margin: 20rpx 0 30rpx;
}

.card-top {
	/* display: block; */
}

.notice-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.45);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 999;
	padding: 30rpx;
}

.notice-card {
	width: 100%;
	max-width: 680rpx;
	background: #ffffff;
	border-radius: 24rpx;
	padding: 32rpx;
	box-sizing: border-box;
	max-height: 90vh;
	overflow-y: auto;
}

.notice-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	margin-bottom: 24rpx;
}

.header-left {
	display: flex;
	align-items: center;
}

.doc-icon {
	width: 64rpx;
	height: 64rpx;
	border-radius: 16rpx;
	background-color: #1677ff;
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 32rpx;
	margin-right: 20rpx;
}

.main-title {
	font-size: 34rpx;
	font-weight: 600;
	color: #111;
}

.sub-title {
	font-size: 24rpx;
	color: #909399;
	margin-top: 20rpx;
}

.close-btn {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	background-color: #f5f7fa;
	text-align: center;
	line-height: 56rpx;
	font-size: 32rpx;
	color: #909399;
}

.tip-block {
	background-color: #e8f3ff;
	border-radius: 12rpx;
	padding: 20rpx;
	display: flex;
	gap: 12rpx;
	margin-bottom: 24rpx;
}

.tip-icon {
	color: #1677ff;
	font-weight: bold;
}

.tip-text {
	font-size: 26rpx;
	color: #1677ff;
	line-height: 1.6;
}

.section-block {
	background-color: #fbfcfe;
	border-radius: 14rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;
}

.section-title {
	display: flex;
	align-items: center;
	font-size: 30rpx;
	font-weight: 600;
	color: #222;
	margin-bottom: 16rpx;
}

.blue-line {
	width: 8rpx;
	height: 30rpx;
	background-color: #1677ff;
	border-radius: 4rpx;
	margin-right: 12rpx;
}

.section-list {
	font-size: 26rpx;
	color: #222;
	line-height: 1.7;
}

.list-item {
	margin-bottom: 10rpx;
}

.warning-block {
	background-color: #fff2f2;
}

.warning-title {
	color: #d93025;
}

.red-line {
	width: 8rpx;
	height: 30rpx;
	background-color: #d93025;
	border-radius: 4rpx;
	margin-right: 12rpx;
}

.warning-text {
	color: #d93025;
	font-weight: 500;
}

.source-text {
	text-align: center;
	font-size: 24rpx;
	color: #888;
	margin: 16rpx 0 32rpx;
}

.confirm-btn {
	width: 100%;
	height: 88rpx;
	line-height: 88rpx;
	background-color: #1677ff;
	color: #fff;
	text-align: center;
	border-radius: 44rpx;
	font-size: 30rpx;
	font-weight: 500;
}

































.staff-card {
	display: flex;
	align-items: center;
	padding: 24rpx;
	gap: 20rpx;
	position: relative;
}

.avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	background: #f4f4f4;
}

.info-wrap {
	flex: 1;
}

.time-row {
	display: flex;
	align-items: center;
	margin: 10rpx 0;
	font-size: 26rpx;
	color: #909399;
	gap: 6rpx;
}

.tag {
	display: flex;
	align-items: center;
	font-size: 24rpx;
	color: #08b852;
	gap: 4rpx;
}

.stat-card-wrap {
	/* padding: 24rpx; */
}

.card-row {
	display: flex;
	gap: 20rpx;
	margin-bottom: 20rpx;
}

.stat-card {
	flex: 1;
	box-shadow: 0 8rpx 28rpx rgba(22, 60, 45, 0.06);
	background: linear-gradient(135deg, #ffffff 0%, #f3fbf6 100%);
	padding: 20rpx;
	/* border: 1px solid #dddd; */

}

.card-head {
	display: flex;
	align-items: center;
	gap: 16rpx;
	margin-bottom: 24rpx;
}

/* .icon-box {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;

} */

/* .icon-box.blue {
	background: #e8f0ff;
}

.icon-box.pink {
	background: #ffe8f2;
}

.icon-box.green {
	background: #e6f9f0;
}

.icon-box.yellow {
	background: #fff7e6;
} */

.card-title {
	font-size: 24rpx;
	color: #180808;
	font-weight: 500;
}

.card-value {
	font-size: 28rpx;
	font-weight: bold;
	color: #111;
	margin-bottom: 12rpx;
}

.card-desc {
	font-size: 26rpx;
	color: #999;
}

.badge-left {
	display: flex;
	justify-content: flex-start;
	align-items: center;
}

.time-wrapper {
	margin-right: 10rpx;
}

.avatar-wrap {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	overflow: hidden;
	flex-shrink: 0;
}

.avatar {
	width: 100%;
	height: 100%;
}

.avatar-icon {
	background-color: #155DFC;
	display: flex;
	align-items: center;
	justify-content: center;
}

.health-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 24rpx;
	margin-bottom: 32rpx;
}

.health-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	box-sizing: border-box;
}

.card-topline {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
}

.card-icon {
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.card-icon.blue {
	background: #e8f0ff;
}

.card-icon.pink {
	background: #ffe8f2;
}

.card-icon.green {
	background: #e6f9ef;
}

.card-icon.orange {
	background: #fff7e6;
}

.card-tag {
	font-size: 24rpx;
	font-weight: bold;
}

.blue-text {
	color: #155DFC;
}

.pink-text {
	color: #f6339a;
}

.green-text {
	color: #18b566;
}

.orange-text {
	color: #f7b538;
}

.yellow-text {
	color: #fdc700;
}

.gray-text {
	color: #666;
}

.card-title {
	font-size: 28rpx;
	color: #333;
	/* margin-bottom: 16rpx; */
}

.card-main-val {
	font-size: 44rpx;
	font-weight: bold;
	color: #111;
	margin-bottom: 8rpx;
}

.card-sub {
	font-size: 24rpx;
	color: #888;
	margin-bottom: 24rpx;
}

.chart-placeholder {
	font-size: 24rpx;
	color: #aaa;
	background: #f7f8fa;
	padding: 20rpx;
	border-radius: 12rpx;
	text-align: center;
}

.card-row {
	display: flex;
	gap: 20rpx;
	/* 两张卡片之间间距 */
}

.stat-card {
	flex: 1;
	/* 两个平分剩余空间 */
	min-width: 0;
	/* 必加，防止内部内容把卡片撑爆换行 */
}

.chart-wrap {

	width: 100%;
	height: 100rpx;
}

.flex-between {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 10rpx;
}

.chart-contenter {
	background-color: #f9fafb;
	padding: 20rpx 20rpx 0 20rpx;
	border-radius: 5px;
	margin-top: 20rpx;
}

.my-article .view-icon {
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 0;
}

.my-article .flex-start {
	color: #007a55
}

.my-article .flex-start .u-icon {
	margin-left: 10rpx;
}

.recheck-card {
	display: flex;
	align-items: center;
	background: #fff8e8;
	border-radius: 24rpx;
	padding: 32rpx;
	position: relative;
	overflow: hidden;
}

.recheck-card::after {
	content: '';
	position: absolute;
	right: 0;
	top: 0;
	width: 200rpx;
	height: 100%;
	background: radial-gradient(circle at right top, #ffeeb8 0%, transparent 70%);
}

.icon-wrap {
	width: 80rpx;
	height: 80rpx;
	border-radius: 24rpx;
	background-color: #ff9a26;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 28rpx;
	flex-shrink: 0;
}

.content {
	flex: 1;
}

.label {
	font-size: 28rpx;
	color: #b45b10;
	font-weight: 500;
	margin-bottom: 12rpx;
}

.time-text {
	font-size: 26rpx;
	font-weight: bold;
	color: #222;
	margin-bottom: 12rpx;
}

.tip {
	font-size: 22rpx;
	color: #666;
}

.edit-btn {
	display: flex;
	align-items: center;
	background: #ffffff;
	padding: 14rpx 30rpx;
	border-radius: 10rpx;
	z-index: 2;
	color: #d48520;
	font-size: 24rpx;
	font-weight: 700;
}

.edit-btn text {
	/* margin-right: 8rpx; */
}

.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	z-index: 10080;
}

.popup {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	width: 100%;
	background: #fff;
	border-radius: 32rpx 32rpx 0 0;
	overflow: hidden;
	padding: 40rpx 32rpx;
	padding-bottom: calc(28rpx + env(safe-area-inset-bottom));
	box-sizing: border-box;
	z-index: 10081;
	animation: slideUp 0.25s ease;
}

@keyframes slideUp {
	from {
		transform: translateY(100%);
	}

	to {
		transform: translateY(0);
	}
}

.popup-header {
	margin-bottom: 36rpx;
	position: relative;
}

.popup-header .title {
	font-size: 30rpx;
	font-weight: 600;
	color: #222;
}

.desc {
	font-size: 28rpx;
	color: #888;
	margin-top: 8rpx;
}

.close-btn {
	position: absolute;
	top: 0;
	right: 0;
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background: #f5f5f5;
	text-align: center;
	line-height: 64rpx;
	font-size: 32rpx;
	color: #666;
}

.form-item {
	margin-bottom: 40rpx;
}

.form-label {
	font-size: 32rpx;
	color: #222;
	margin-bottom: 20rpx;
}

.row-two {
	display: flex;
	gap: 20rpx;
}

.col {
	flex: 1;
}

.input-box {
	border: 1rpx solid #e5e7eb;
	border-radius: 16rpx;
	height: 60rpx;
	line-height: 60rpx;
	padding: 0 24rpx;
	font-size: 24rpx;
	color: #222;
	background: #fff;
}

.tip-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 20rpx;
}

.tip-text {
	font-size: 26rpx;
	color: #888;
}

.btn-empty {
	font-size: 24rpx;
	height: 60rpx;
	line-height: 60rpx;

	color: #d48520;
	border: 1rpx solid #ffe8c2;
	padding: 0 20rpx;
	border-radius: 12rpx;
}

.footer {
	display: flex;
	gap: 24rpx;
}

.btn-cancel,
.btn-save {
	flex: 1;
	height: 60rpx;
	line-height: 60rpx;
	border-radius: 999rpx;
	font-size: 26rpx;

}

.btn-cancel {
	background-color: #f3f4f6;
	color: #333;
	border: 1px solid #f3f4f6;
}

.btn-save {
	background-color: #ff9a26;
	border: 1px solid #ff9a26;
	color: #fff;
}

.chart-empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	height: 100rpx;
}

.empty-text {
	/* margin-top: 8rpx; */
	font-size: 24rpx;
	color: #999;
}
</style>
