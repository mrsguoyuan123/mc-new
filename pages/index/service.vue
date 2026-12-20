<template>
	<view class="page-content">
		<!-- <view  class="start-banner">
			<view class="start-info">
				<text class="start-title">患者已确认，等待开始服务</text>
				<text class="start-desc">开始后可进行到院签到和服务记录</text>
			</view>
			<button class="start-btn" :disabled="actionLoading" @click="startService">开始服务</button>
		</view> -->

		<!-- 改动位置：新增页面加载态 -->
		<view v-if="pageLoading" class="state-box">
			<u-loading-icon mode="circle" color="#2563ff" size="48rpx"></u-loading-icon>
			<text class="state-text">正在加载陪诊任务...</text>
		</view>

		<!-- 改动位置：新增空状态/异常状态 -->
		<view v-else-if="!hasOrder" class="state-box">
			<u-icon name="order" color="#c0c4cc" size="72rpx"></u-icon>
			<text class="state-title">{{ pageError || '暂无可执行的陪诊服务' }}</text>
			<text class="state-desc">请在陪诊首页确认订单状态后重试</text>
			<button class="state-btn" @click="retryLoad">刷新重试</button>
		</view>

		<template v-else>
			<!-- 改动位置：待开始订单增加开始服务入口 -->
			<!-- <view v-if="orderStatus === 'CONFIRMED'" class="start-banner">
			<view class="start-info">
				<text class="start-title">患者已确认，等待开始服务</text>
				<text class="start-desc">开始后可进行到院签到和服务记录</text>
			</view>
			<button class="start-btn" :disabled="actionLoading" @click="startService">开始服务</button>
		</view>

		<view v-if="orderStatus === 'WAIT_ACCEPT' || orderStatus === 'CANCELLED'" class="state-box inline-state">
			<text class="state-title">{{ orderStatus === 'CANCELLED' ? '该服务已取消' : '该订单尚未接单' }}</text>
			<text class="state-desc">请返回陪诊首页处理订单</text>
		</view> -->

			<!--患者信息卡片-->
			<view v-if="canService" class="patient-card card-border-gray">
				<view class="card-header">
					<view class="avatar">
						<u-icon name="account" color="#9c27b0" size="60rpx"></u-icon>
					</view>
					<view class="header-info">
						<view class="row-name">
							<text class="name">{{ user.name }}</text>
							<text class="age">{{ user.age === '--' ? '年龄未填' : user.age + '岁' }}</text>
						</view>
						<view class="row-status">
							<text class="status-text">{{ user.status }}</text>
						</view>
					</view>
				</view>
				<view class="info-item">
					<u-icon name="phone" color="#909399" size="32rpx"></u-icon>
					<text class="info-val">{{ user.phone }}</text>
				</view>
				<view class="info-item" v-if="user.serviceTime">
					<u-icon name="clock" color="#909399" size="32rpx"></u-icon>
					<text class="info-val">{{ user.serviceTime }}</text>
				</view>
				<view class="info-item addr-row">
					<view class="addr-left">
						<u-icon name="map" size="32rpx" color="#909399"></u-icon>
						<text class="info-val">{{ user.hospital }}</text>
					</view>
					<view class="nav-btn" @click="goNav">
						<text class="custom-icon custom-icon-navigation icon-bold mr-10"
							style="font-size:28rpx;color:#2563ff;"></text>
						<view>导航</view>
					</view>
				</view>
			</view>

			<!--陪诊任务卡片-->
			<view v-if="canService" class="task-card card-border-gray">
				<view class="card-title">陪诊任务</view>
				<view class="timeline">
					<!--任务1：到院签到-->
					<view class="timeline-item timeline-line">
						<view class="dot" :class="getDotClass(1)"></view>
						<view class="timeline-body">
							<view class="task-title" :class="getTitleClass(1)">任务 1: 到院签到</view>
							<view v-if="task1Done" class="done-row">
								<u-icon name="checkmark-circle" color="#27ae60" size="34rpx"></u-icon>
								<text class="done-text">已完成</text>
							</view>
							<view class="btn-group"
								v-if="currentTask === 1 && !task1Done && orderStatus === 'IN_SERVICE'">
								<view class="margin-bottom-1">
									<view v-if="locDone"
										class="done-row border-green bg-green radius-15 padding-1 border-2">
										<u-icon name="checkmark-circle" color="#27ae60" size="34rpx"></u-icon>
										<text class="done-text font-bold text-center">定位打卡已完成</text>
									</view>
									<button v-else class="purple-btn radius-15" @click="locationCheck">
										<u-icon name="map" size="36rpx" color="#fff"></u-icon>
										<text>定位打卡</text>
									</button>
								</view>
								<view>
									<view v-if="photoDone"
										class="done-row border-green bg-green radius-15 padding-1 border-2">
										<u-icon name="checkmark-circle" color="#27ae60" size="34rpx"></u-icon>
										<text class="done-text font-bold text-center">拍照打卡已完成</text>
									</view>
									<button v-else class="purple-btn  radius-15" @click="photoCheck">
										<u-icon name="camera" size="36rpx" color="#fff"></u-icon>
										<text>{{ checkinData.photos.length ? '继续拍照' : '拍照打卡' }}</text>
									</button>
								</view>
								<scroll-view v-if="checkinData.photos.length" scroll-x class="photo-scroll">
									<view class="photo-list">
										<image v-for="(photo, index) in checkinData.photos" :key="index"
											class="photo-thumb" :src="photo" mode="aspectFill"></image>
									</view>
								</scroll-view>

								<button v-if="task1AllDone" class=" purple-btn  radius-15 margin-top-10"
									:disabled="actionLoading" @click="goTask2">提交到院签到</button>
							</view>

						</view>
					</view>

					<!--任务2：诊疗进展记录-->
					<view class="timeline-item timeline-line">
						<view class="dot" :class="getDotClass(2)"></view>
						<view class="timeline-body">
							<view class="task-title" :class="getTitleClass(2)">任务 2: 诊疗进展记录</view>
							<view v-if="task2Done" class="done-row">
								<u-icon name="checkmark-circle" color="#27ae60" size="34rpx"></u-icon>
								<text class="done-text">已完成</text>
							</view>
							<view v-if="currentTask === 2 && !task2Done && orderStatus === 'IN_SERVICE'"
								class="task-form">
								<view class="form-label">当前进展描述</view>
								<textarea class="textarea" v-model="submitForm.progressDesc" placeholder=""></textarea>
								<view class="form-label">异常反馈</view>

								<picker mode="selector" :value="submitForm.abnormalIdx" :range="abnormalList"
									@change="onAbnormalChange">
									<view class="picker-box">{{ abnormalList[submitForm.abnormalIdx] }}</view>
								</picker>
								<button :disabled="!btnDisabled1" class="purple-btn  radius-15 margin-top-10"
									:loading="actionLoading" @click="submitTask2">下一步</button>
							</view>
						</view>
					</view>

					<!--任务3：最终陪诊反馈-->
					<view class="timeline-item">
						<view class="dot" :class="getDotClass(3)"></view>
						<view class="timeline-body">
							<view class="task-title" :class="getTitleClass(3)">任务 3: 最终陪诊反馈</view>
							<view v-if="task3Done" class="done-row">
								<u-icon name="checkmark-circle" color="#27ae60" size="34rpx"></u-icon>
								<text class="done-text">已完成</text>
							</view>
							<view v-if="currentTask === 3 && !task3Done && orderStatus === 'IN_SERVICE'"
								class="task-form">
								<view class="form-label">陪诊总结</view>
								<textarea class="textarea" v-model="submitForm.summaryText"
									placeholder="请对本次陪诊服务进行总结..."></textarea>
								<view class="form-label">服务是否达成</view>
								<view class="radio-group">
									<view class="radio-item radius-15 mr-24"
										:class="{ active: submitForm.serviceResult === 1 }"
										@click="submitForm.serviceResult = 1">
										已达成</view>
									<view class="radio-item radius-15"
										:class="{ active: submitForm.serviceResult === 0 }"
										@click="submitForm.serviceResult = 0">
										未达成</view>
								</view>
								<button :disabled="!btnDisabled2" class="submit-btn  radius-15 margin-top-10"
									:loading="actionLoading" @click="submitAllRecord">提交陪诊记录</button>
							</view>
						</view>
					</view>
				</view>
			</view>
		</template>

		<myTabbar :current="1"></myTabbar>
		<u-toast ref="uToast"></u-toast>
	</view>
</template>

<script>
import myTabbar from "@/components/myTabbar.vue";
import {
	getEscortOrdersApi,
	getEscortOrdersByIdApi,
	putEscortOrdersByIdStartApi,
	postEscortOrdersByIdCheckinApi,
	postEscortOrdersByIdServiceRecordApi,
	postFilesUploadApi,
	getAmapGeocode
} from "@/api/frontApikit.js";
// import { AMapWX } from "@/static/amap‑wx.130.js"

export default {
	components: {
		myTabbar
	},

	data() {
		return {
			pageLoading: false, // 页面加载状态
			pageError: '', // 页面空状态文案
			actionLoading: false, // 按钮提交状态
			currentOrderId: '', // 当前订单ID
			orderStatus: '', // 当前订单状态
			orderDetail: null, // 订单详情原始数据
			booking: {},
			patient: {},
			checkinData: {
				latitude: null,
				longitude: null,
				address: '',
				photos: []
			}, // 到院签到数据
			hasCheckin: false, // 是否已到院签到
			hasServiceRecord: false, // 是否已提交服务记录
			abnormalOptions: [
				{ label: '空巢老人', value: 'EMPTY_NESTER' },
				{ label: '行动不便', value: 'MOBILITY_IMPAIRED' },
				{ label: '其他异常', value: 'OTHER' }
			], // 异常反馈选项

			user: {
				name: "孙患者",
				age: 45,
				status: "陪诊进行中",
				phone: "138****5678",
				hospital: "杭州市第一人民医院",
				serviceTime: ""
			},
			address: "杭州市西湖区西湖景区",
			destLat: null, //目的地纬度 latitude
			destLng: null, //目的地经度 longitude
			locDone: false, //是否完成定位打卡
			photoDone: false, //是否完成拍照打卡
			currentTask: 1,
			task1Done: false,
			task2Done: false,
			submitForm: {
				progressDesc: "",
				abnormalIdx: '',
				abnormalOtherText: "", // 其他异常补充文字
				summaryText: "",
				serviceResult: '',
			},
			pollTimer: null,

			abnormalList: ["空巢老人", "行动不便", "其他异常"],
			task3Done: false,
			task1Finished: false,
		}
	},
	onLoad(options) {
		this.initServicePage(options || {});
	},
	onUnload() {
		if (this.pollTimer) {
			clearInterval(this.pollTimer)
			this.pollTimer = null
		}
	},
	computed: {
		// 是否存在当前订单
		hasOrder() {
			return !!this.currentOrderId;
		},
		// 可执行服务流程的订单状态
		canService() {
			return this.orderStatus === 'CONFIRMED' ||
				this.orderStatus === 'IN_SERVICE' ||
				this.orderStatus === 'COMPLETED';
		},
		task1AllDone() {
			return this.hasCheckin || (this.locDone && this.photoDone && this.checkinData.latitude !== null)
		},
		// 第二步按钮：就诊进展 + 异常选择 必填
		btnDisabled1() {
			const descOk = this.submitForm.progressDesc.trim() !== ''
			const abnormalOk = this.submitForm.abnormalIdx !== ''
			return !(descOk && abnormalOk)
		},
		// 第三步按钮：陪诊总结 + 服务结果 必填
		btnDisabled2() {
			const summaryOk = this.submitForm.summaryText.trim() !== ''
			const resultOk = this.submitForm.serviceResult !== ''
			return !(summaryOk && resultOk)
		},
	},
	methods: {
		// 初始化服务页，优先读取路由订单
		async initServicePage(options) {
			const id = options.id || options.orderId || '';
			const status = options.orderStatus || options.status || '';
			this.pageLoading = true;
			this.pageError = '';
			try {
				if (id) {
					await this.loadOrderDetail(id, status);
				} else {
					await this.loadCurrentServiceOrder();
				}
			} catch (error) {
				this.handleError(error, '陪诊任务加载失败');
				this.pageError = '陪诊任务加载失败';
			} finally {
				this.pageLoading = false;
			}
		},
		// 未带订单ID时自动寻找当前服务/待开始订单
		async loadCurrentServiceOrder() {
			const statuses = ['IN_SERVICE'];
			for (let i = 0; i < statuses.length; i += 1) {
				const result = await getEscortOrdersApi({
					status: statuses[i],
					page: 1,
					pageSize: 1
				});
				const list = this.extractList(result);
				if (list.length) {
					const order = list[0] || {};
					await this.loadOrderDetail(order.id, order.status || statuses[i]);
					return;
				}
			}
			this.resetOrderState('暂无可执行的陪诊服务');
		},
		// 获取订单详情并归一化页面字段
		async loadOrderDetail(id, status) {
			if (!id) {
				this.resetOrderState('缺少订单ID');
				return;
			}
			const data = await getEscortOrdersByIdApi({ id }) || {};
			this.orderDetail = data;
			this.booking = data.booking
			this.patient = data.patient

			this.normalizeOrderDetail(data, id, status);
		},
		// 重置无订单状态
		resetOrderState(message) {
			this.currentOrderId = '';
			this.orderStatus = '';
			this.orderDetail = null;
			this.pageError = message || '';
		},
		// 解析订单详情并填充患者卡片和任务进度
		normalizeOrderDetail(data, fallbackId, fallbackStatus) {
			const booking = data.booking || {};
			const patient = data.patient || {};
			const serviceRecord = data.serviceRecord || {};
			const checkins = Array.isArray(data.checkins) ? data.checkins : [];
			const arriveCheckin = this.findArriveCheckin(checkins);
			const merged = Object.assign({}, booking, patient, data.patientInfo || {}, data);
			const address = data.serviceAddress;
			const rawPhone = merged.phone || merged.mobile || merged.contactPhone || patient.phone || '';
			const photos = arriveCheckin ? this.normalizePhotos(arriveCheckin.photos) : [];

			this.currentOrderId = booking.id || data.id || merged.orderId || fallbackId;
			this.orderStatus = booking.status || data.status || merged.status || fallbackStatus || '';
			this.address = address;
			//  this.city = address;
			this.destLat = this.toFiniteNumber(merged.latitude || patient.latitude || booking.latitude);
			this.destLng = this.toFiniteNumber(merged.longitude || patient.longitude || booking.longitude);
			this.hasCheckin = !!arriveCheckin;
			this.hasServiceRecord = !!(serviceRecord && Object.keys(serviceRecord).length);
			this.checkinData = {
				latitude: arriveCheckin ? this.toFiniteNumber(arriveCheckin.latitude) : null,
				longitude: arriveCheckin ? this.toFiniteNumber(arriveCheckin.longitude) : null,
				address: arriveCheckin ? (arriveCheckin.address || address) : '',
				photos
			};
			this.user = {
				name: patient.name || merged.patientName || merged.name || '未命名患者',
				age: this.toNumber(merged.age) ? merged.age : '--',
				status: this.getStatusText(this.orderStatus),
				phone: this.maskPhone(rawPhone),
				hospital: address,
				serviceTime: this.formatServiceTime(merged.serviceDate || booking.serviceDate, merged.period || booking.timeSlot)
			};
			this.fillServiceForm(serviceRecord);
			this.syncTaskState(serviceRecord, arriveCheckin);
		},
		// 根据签到和服务记录恢复任务进度
		syncTaskState(serviceRecord, arriveCheckin) {
			this.locDone = !!arriveCheckin;
			this.photoDone = !!(arriveCheckin && this.checkinData.photos.length);
			this.task1Done = !!arriveCheckin;
			if (this.hasServiceRecord) {
				this.task1Done = true;
				this.task2Done = true;
				this.task3Done = true;
				this.currentTask = 3;
				return;
			}
			this.task2Done = false;
			this.task3Done = false;
			this.currentTask = arriveCheckin ? 2 : 1;
		},
		// 回填历史服务记录
		fillServiceForm(serviceRecord) {
			const abnormalValue = serviceRecord.otherSituation || '';
			const abnormalIdx = this.abnormalOptions.findIndex(item => item.value === abnormalValue);
			this.submitForm = {
				progressDesc: serviceRecord.recoveryDescription || '',
				abnormalIdx: abnormalIdx > -1 ? abnormalIdx : '',
				abnormalOtherText: '',
				summaryText: serviceRecord.specialFeedback || '',
				serviceResult: serviceRecord.taskCompleted === 'INCOMPLETE' ? 0 : (serviceRecord.taskCompleted ? 1 : '')
			};
		},
		// 查找到院签到记录
		findArriveCheckin(checkins) {
			for (let i = 0; i < checkins.length; i += 1) {
				const type = String(checkins[i].type || '').toUpperCase();
				if (type === 'ARRIVE' || type === 'CHECK_IN' || type === 'ARRIVAL') return checkins[i];
			}
			return null;
		},
		// 拼接服务地址
		buildServiceAddress(booking, patient, merged) {
			if (merged.address || patient.address) return merged.address || patient.address;
			const hospitalPart = [booking.hospital, booking.department].filter(Boolean).join(' ');
			return hospitalPart || booking.address || merged.hospitalName || '暂无服务地址';
		},
		// 状态码转中文
		getStatusText(status) {
			const map = {
				WAIT_ACCEPT: '待接单',
				CONFIRMED: '待开始服务',
				IN_SERVICE: '陪诊进行中',
				COMPLETED: '服务已完成',
				CANCELLED: '服务已取消'
			};
			return map[status] || '陪诊服务';
		},
		// 开始服务
		async startService() {
			if (this.actionLoading || !this.currentOrderId) return;
			const confirmed = await this.confirmAction('确认现在开始本次陪诊服务吗？');
			if (!confirmed) return;
			this.actionLoading = true;
			try {
				await putEscortOrdersByIdStartApi({ id: this.currentOrderId });
				uni.showToast({ title: '服务已开始', icon: 'success' });
				await this.loadOrderDetail(this.currentOrderId, 'IN_SERVICE');
			} catch (error) {
				this.handleError(error, '开始服务失败');
			} finally {
				this.actionLoading = false;
			}
		},
		// 手动刷新页面
		retryLoad() {
			this.initServicePage({
				id: this.currentOrderId,
				orderStatus: this.orderStatus
			});
		},
		// 导航
		// 原有高德App导航备用方法（保留旧逻辑，页面导航统一使用上方 goNav）
		async legacyGoNav() {
			if (this.destLat !== null && this.destLng !== null) {
				uni.openLocation({
					latitude: Number(this.destLat),
					longitude: Number(this.destLng),
					name: this.user.name,
					address: this.address,
					fail: () => uni.showToast({ title: '打开地图失败', icon: 'none' })
				});
				return;
			}
			try {
				uni.showLoading({ title: '解析地址中...' });
				const geo = await this.getGeoByAddress(this.address);
				this.destLat = geo.latitude;
				this.destLng = geo.longitude;
				uni.openLocation({
					latitude: geo.latitude,
					longitude: geo.longitude,
					name: this.user.name,
					address: geo.formattedAddress || this.address,
					fail: () => uni.showToast({ title: '打开地图失败', icon: 'none' })
				});
			} catch (error) {
				uni.setClipboardData({
					data: this.address,
					success: () => uni.showToast({ title: '地址已复制', icon: 'none' })
				});
			} finally {
				uni.hideLoading();
			}
		},
		// 定位打卡：优先 gcj02 定位，失败自动降级使用模拟固定坐标
		async locationCheck() {
			if (this.actionLoading || this.hasCheckin) return;
			this.actionLoading = true;
			uni.showLoading({ title: '定位中...', mask: true });
			try {
				// 1. 先检查定位授权
				const settingRes = await uni.getSetting();
				const auth = settingRes.authSetting;

				// 定位权限被永久拒绝，直接引导打开小程序设置
				if (auth['scope.userLocation'] === false) {
					uni.hideLoading();
					uni.showModal({
						title: '位置权限未开启',
						content: '需要位置权限才能打卡，请前往设置开启位置信息',
						confirmText: '去设置',
						success: (modal) => {
							if (modal.confirm) {
								uni.openSetting();
							}
						}
					});
					return;
				}

				// 2. 获取定位
				const location = await this.getCurrentLocation();
				if (!location || !location.latitude || !location.longitude) {
					throw new Error('定位坐标为空');
				}

				// 已有地址直接走，没有地址才调用高德逆编码
				if (!location.address) {
					const lngLat = `${Number(location.longitude)},${Number(location.latitude)}`;
					console.log(lngLat);
					const regeoRes = await this.getAmapRegeo(lngLat);
					if (regeoRes.code === 0 && regeoRes.data?.regeocode?.formatted_address) {
						location.address = regeoRes.data.regeocode.formatted_address;
					} else {
						location.address = '';
					}
				}

				this.applyLocation(location, false);
				uni.showToast({ title: '定位成功', icon: 'success' });
			} catch (error) {
				const message = String((error && error.errMsg) || (error && error.message) || '');
				console.error('定位异常：', message);

				uni.hideLoading();
				if (/cancel/i.test(message)) {
					uni.showToast({ title: '已取消定位', icon: 'none' });
				} else if (/auth deny|permission/i.test(message)) {
					uni.showModal({
						title: '位置权限未开启',
						content: '需要位置权限才能打卡，请前往设置开启位置信息',
						confirmText: '去设置',
						success: (modal) => {
							if (modal.confirm) uni.openSetting();
						}
					});
				} else if (/timeout|time out/i.test(message)) {
					uni.showToast({ title: '定位超时，请到开阔位置重试', icon: 'none', duration: 2200 });
				} else if (/signal/i.test(message)) {
					uni.showToast({ title: '定位信号弱，请到开阔位置重试', icon: 'none', duration: 2200 });
				} else {
					uni.showToast({ title: '定位获取失败，请检查定位权限和GPS', icon: 'none', duration: 2200 });
				}
			} finally {
				this.actionLoading = false;
			}
		},

		applyLocation(location, isMock) {
			this.checkinData.latitude = Number(location.latitude);
			this.checkinData.longitude = Number(location.longitude);
			this.checkinData.address = location.address || this.address || '';
			this.task1Finished = true;
			this.locDone = true;
			// 现在不再有 isMock = true 的分支
		},
		// 新增：调用后端代理的高德逆地理编码
		async getAmapRegeo(lngLat) {
			return new Promise((resolve, reject) => {
				uni.request({
					url: `/amap/regeo`,
					method: 'GET',
					data: {
						location: lngLat,
						extensions: 'base'
					},
					success: (res) => {
						resolve(res.data)
					},
					fail: (err) => {
						reject(err)
					}
				})
			})
		},

		// ===== 【调试造假数据块 - 结束】 =====
		// 拍照打卡：仅唤起相机，限制 1~3 张，上传拿到 URL 后再提交签到
		photoCheck() {
			if (this.actionLoading || this.hasCheckin) return;
			const remain = 3 - this.checkinData.photos.length;
			if (remain <= 0) {
				uni.showToast({ title: '签到照片最多 3 张', icon: 'none' });
				return;
			}
			uni.chooseImage({
				count: remain,
				sizeType: ['compressed'],
				sourceType: ['camera'],
				success: res => {
					const files = res.tempFilePaths || [];
					if (files.length) this.uploadCheckinPhotos(files);
				},
				fail: error => {
					if (error && /cancel/i.test(String(error.errMsg || ''))) return;
					uni.showToast({ title: '拍照失败，请检查相机权限', icon: 'none' });
				}
			});
		},
		// 上传签到照片（先调文件上传接口，拿到真实 URL）
		async uploadCheckinPhotos(files) {
			this.actionLoading = true;
			uni.showLoading({ title: '照片上传中...', mask: true });
			try {
				for (let i = 0; i < files.length; i += 1) {
					const result = await postFilesUploadApi({
						filePath: files[i],
						name: 'file',
						dir: 'checkin'
					});
					const url = this.extractUploadedFileUrl(result);
					if (url) this.checkinData.photos.push(url);
					if (this.checkinData.photos.length > 3) this.checkinData.photos = this.checkinData.photos.slice(0, 3);
				}
				this.task1Finished = true;
				this.photoDone = this.checkinData.photos.length > 0;
				uni.showToast({ title: '照片上传成功', icon: 'success' });
			} catch (error) {
				this.handleError(error, '照片上传失败');
			} finally {
				this.actionLoading = false;
				uni.hideLoading();
			}
		},
		// 获取设备当前定位（gcj02）
		getCurrentLocation() {
			return new Promise(async (resolve, reject) => {
				// 先尝试高精度
				uni.getLocation({
					type: 'gcj02',
					geocode: true,
					isHighAccuracy: true,
					timeout: 8000,
					highAccuracyExpireTime: 3500,
					success: res => {
						let address = '';
						if (res.address) {
							address = [
								res.address.province,
								res.address.city,
								res.address.district,
								res.address.street,
								res.address.streetNum
							].filter(Boolean).join('');
						}
						resolve({
							latitude: res.latitude,
							longitude: res.longitude,
							address
						});
					},
					fail: async (err) => {
						// 高精度失败，尝试模糊定位兜底
						if (err.errMsg?.includes('timeout') || err.errMsg?.includes('fail')) {
							uni.getLocation({
								type: 'gcj02',
								isHighAccuracy: false,
								timeout: 6000,
								success: res2 => {
									resolve({
										latitude: res2.latitude,
										longitude: res2.longitude,
										address: ''
									});
								},
								fail: err2 => reject(err2)
							})
						} else {
							reject(err);
						}
					}
				});
			});
		},
		// 本地时间格式化为 yyyy-MM-ddTHH:mm:ss
		formatCapturedAt(date) {
			const pad = value => String(value).padStart(2, '0');
			const year = date.getFullYear();
			const month = pad(date.getMonth() + 1);
			const day = pad(date.getDate());
			const hours = pad(date.getHours());
			const minutes = pad(date.getMinutes());
			const seconds = pad(date.getSeconds());
			return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
		},
		// 签到入参校验
		validateCheckinPayload(payload) {
			if (typeof payload.latitude !== 'number' || Number.isNaN(payload.latitude) || payload.latitude < -90 || payload.latitude > 90) {
				return '纬度需在 -90~90 之间';
			}
			if (typeof payload.longitude !== 'number' || Number.isNaN(payload.longitude) || payload.longitude < -180 || payload.longitude > 180) {
				return '经度需在 -180~180 之间';
			}
			if (!payload.address || typeof payload.address !== 'string') {
				return '签到地址不能为空';
			}
			if (payload.address.length > 255) {
				return '签到地址不能超过 255 个字符';
			}
			if (!Array.isArray(payload.photos) || payload.photos.length < 1 || payload.photos.length > 3) {
				return '签到照片需 1~3 张';
			}
			if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(payload.capturedAt)) {
				return '打卡时间格式不正确';
			}
			return '';
		},
		// 确认操作弹窗
		confirmAction(content) {
			return new Promise(resolve => {
				uni.showModal({
					title: '操作确认',
					content,
					confirmText: '确认',
					cancelText: '取消',
					success: res => resolve(!!res.confirm),
					fail: () => resolve(false)
				});
			});
		},
		// 统一异常提示，接口封装已提示的错误不重复打断流程
		handleError(error, fallback) {
			const message = (error && (error.message || error.errMsg)) || fallback || '请求失败';
			console.warn('[service]', fallback || message, error);
			if (!error || !error.isApiError) {
				uni.showToast({ title: fallback || message, icon: 'none', duration: 2200 });
			}
		},
		// 兼容数组、分页对象和业务包裹对象
		extractList(data) {
			if (Array.isArray(data)) return data;
			if (!data) return [];
			if (Array.isArray(data.list)) return data.list;
			if (Array.isArray(data.records)) return data.records;
			if (Array.isArray(data.rows)) return data.rows;
			if (Array.isArray(data.items)) return data.items;
			if (Array.isArray(data.data)) return data.data;
			return [];
		},
		// 转有限数字，失败返回 null
		toFiniteNumber(value) {
			const num = Number(value);
			return Number.isFinite(num) ? num : null;
		},
		// 判断数字字段是否有效
		toNumber(value) {
			const num = Number(value);
			return Number.isFinite(num) && num > 0 ? num : 0;
		},
		// 手机号脱敏
		maskPhone(phone) {
			const value = String(phone || '').trim();
			if (!value) return '暂无联系电话';
			if (value.indexOf('*') > -1) return value;
			if (/^1\d{10}$/.test(value)) return value.slice(0, 3) + '****' + value.slice(7);
			if (value.length >= 7) return value.slice(0, 3) + '****' + value.slice(-4);
			return value;
		},
		// 格式化服务日期和时段
		formatServiceTime(date, period) {
			if (!date) return period || '';
			let dateText = String(date);
			const time = new Date(dateText.replace(/-/g, '/'));
			if (!Number.isNaN(time.getTime())) {
				const month = String(time.getMonth() + 1).padStart(2, '0');
				const day = String(time.getDate()).padStart(2, '0');
				dateText = `${time.getFullYear()}-${month}-${day}`;
			}
			const periodMap = {
				MORNING: '上午',
				AFTERNOON: '下午',
				FULLDAY: '全天'
			};
			const periodText = periodMap[String(period || '').toUpperCase()] || period || '';
			return periodText ? `${dateText} ${periodText}` : dateText;
		},
		// 兼容字符串、JSON字符串、对象数组等照片结构
		normalizePhotos(photos) {
			let list = [];
			if (!photos) return list;
			if (typeof photos === 'string') {
				const text = photos.trim();
				if (text.indexOf('[') === 0) {
					try {
						list = JSON.parse(text);
					} catch (error) {
						list = text.split(',');
					}
				} else {
					list = text.split(',');
				}
			} else if (Array.isArray(photos)) {
				list = photos;
			}
			return list.map(item => {
				if (typeof item === 'string') return this.normalizeFileUrl(item);
				return this.extractUploadedFileUrl(item || {});
			}).filter(Boolean);
		},
		// 拼接文件访问地址
		normalizeFileUrl(url) {
			if (url === null || url === undefined) return '';
			let value = String(url).trim();
			if (!value || value.indexOf('{') === 0 || value.indexOf('[') === 0) return '';
			if (/^(https?:|wxfile:|blob:|data:|\.\/|file:|cloud:|static\/|@\/)/i.test(value)) return value;
			if (/^[a-zA-Z]:[\\/]/.test(value)) return value;
			if (value.indexOf('/files/') === 0) return 'http://followup.ijunyuan.cn/api/v1' + value;
			if (value.indexOf('/') === 0) return 'http://followup.ijunyuan.cn/api/v1' + value;
			return 'http://followup.ijunyuan.cn/api/v1/files/' + value.replace(/^\/+/, '');
		},
		// 从上传响应中提取图片地址
		extractUploadedFileUrl(result) {
			if (!result) return '';
			if (typeof result === 'string') return this.normalizeFileUrl(result.trim());
			if (Array.isArray(result)) {
				for (let i = 0; i < result.length; i += 1) {
					const url = this.extractUploadedFileUrl(result[i]);
					if (url) return url;
				}
				return '';
			}
			const keys = ['url', 'fileUrl', 'imageUrl', 'accessUrl', 'downloadUrl', 'previewUrl',
				'fullUrl', 'filePath', 'path', 'src', 'fileId', 'id', 'fileName', 'filename',
				'urlPath', 'remoteUrl', 'fullPath'];
			for (let i = 0; i < keys.length; i += 1) {
				if (result[keys[i]] !== undefined && result[keys[i]] !== null) {
					const url = this.normalizeFileUrl(result[keys[i]]);
					if (url) return url;
				}
			}
			if (result.dir && result.filename) {
				return this.normalizeFileUrl(String(result.dir).replace(/\/$/, '') + '/' + result.filename);
			}
			const nestedKeys = ['data', 'file', 'image', 'attachment', 'result', 'record'];
			for (let j = 0; j < nestedKeys.length; j += 1) {
				if (result[nestedKeys[j]] && typeof result[nestedKeys[j]] === 'object') {
					const url = this.extractUploadedFileUrl(result[nestedKeys[j]]);
					if (url) return url;
				}
			}
			return '';
		},
		//获取圆点样式
		getDotClass(taskNo) {
			if (taskNo === 1 && this.task1AllDone) return "dot-finish";
			if (taskNo === 2 && this.task2Done) return "dot-finish";
			if (taskNo === 3 && this.task3Done) return "dot-finish";

			if (this.currentTask === taskNo) return "dot-active";
			return "dot-wait";
		},
		getTitleClass(taskNo) {
			if (taskNo === 1 && this.task1AllDone) return "text-gray";
			if (taskNo === 2 && this.task2Done) return "text-gray";
			if (taskNo === 3 && this.task3Done) return "text-gray";
			if (this.currentTask > taskNo) return "text-gray";
			return "";
		},
		// 校验服务是否已开始
		ensureServiceStarted() {
			if (this.orderStatus !== 'IN_SERVICE') {
				uni.showToast({ title: '请先点击开始服务', icon: 'none' });
				return false;
			}
			return true;
		},
		// 提交到院签到：定位 + 照片（必填）+ capturedAt，成功后进入任务2
		async goTask2() {
			if (!this.ensureServiceStarted() || this.actionLoading || this.hasCheckin) return;
			if (this.checkinData.latitude === null || this.checkinData.longitude === null) {
				uni.showToast({ title: '请先完成定位打卡', icon: 'none' });
				return;
			}
			if (!this.checkinData.photos.length) {
				uni.showToast({ title: '请先拍照上传签到照片', icon: 'none' });
				return;
			}
			const payload = {
				latitude: Number(this.checkinData.latitude),
				longitude: Number(this.checkinData.longitude),
				address: (this.checkinData.address || this.address || '').slice(0, 255),
				capturedAt: this.formatCapturedAt(new Date()),
				photos: this.checkinData.photos.slice(0, 3)
			};
			const invalid = this.validateCheckinPayload(payload);
			if (invalid) {
				uni.showToast({ title: invalid, icon: 'none' });
				return;
			}
			this.actionLoading = true;
			uni.showLoading({ title: '签到提交中...', mask: true });
			try {
				await postEscortOrdersByIdCheckinApi({
					id: this.currentOrderId,
					data: payload
				});
				this.hasCheckin = true;
				this.task1Done = true;
				this.locDone = true;
				this.photoDone = true;
				this.currentTask = 2;
				uni.showToast({ title: '到院签到成功', icon: 'success' });
			} catch (error) {
				this.handleError(error, '到院签到失败');
			} finally {
				this.actionLoading = false;
				uni.hideLoading();
			}
		},
		// 选择异常反馈类型
		onAbnormalChange(e) {
			this.submitForm.abnormalIdx = Number(e.detail.value)
		},
		// 校验第二步并进入最终反馈
		submitTask2() {
			if (!this.ensureServiceStarted() || this.hasServiceRecord) return;
			if (!this.submitForm.progressDesc.trim()) {
				uni.showToast({ title: "请填写就诊进展", icon: "none" })
				return
			}
			if (this.submitForm.abnormalIdx === '') {
				uni.showToast({ title: "请选择异常类型", icon: "none" })
				return
			}
			this.task2Done = true
			this.currentTask = 3
		},
		// 提交最终陪诊服务记录
		async submitAllRecord() {
			if (!this.ensureServiceStarted() || this.actionLoading || this.hasServiceRecord) return;
			if (!this.submitForm.summaryText.trim()) {
				uni.showToast({ title: "请填写陪诊总结", icon: "none" })
				return
			}
			if (this.submitForm.serviceResult === '') {
				uni.showToast({ title: "请选择服务结果", icon: "none" })
				return
			}
			const option = this.abnormalOptions[this.submitForm.abnormalIdx] || {};
			let otherSituation = option.value;
			if (option.value === 'OTHER') {
				otherSituation = this.submitForm.abnormalOtherText.trim() || 'OTHER';
			}
			this.actionLoading = true;
			uni.showLoading({ title: '提交中...', mask: true });
			try {
				await postEscortOrdersByIdServiceRecordApi({
					id: this.currentOrderId,
					data: {
						recoveryDescription: this.submitForm.progressDesc.trim(),
						otherSituation,
						specialFeedback: this.submitForm.summaryText.trim(),
						taskCompleted: this.submitForm.serviceResult === 0 ? 'INCOMPLETE' : 'COMPLETED'
					}
				});
				this.hasServiceRecord = true;
				this.task2Done = true;
				this.task3Done = true;
				this.currentTask = 3;
				uni.showToast({ title: '陪诊记录已提交', icon: 'success' });
				await this.loadOrderDetail(this.currentOrderId, 'COMPLETED');
			} catch (error) {
				this.handleError(error, '陪诊记录提交失败');
			} finally {
				this.actionLoading = false;
				uni.hideLoading();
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
		async goNav() {
			try {
				uni.showLoading({ title: "解析地址中..." })
				const data = {
					address: this.address,

				}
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
		}
	}
}

</script>
<style scoped>
/* page {
		background: #f4f6fa;
	} */

/* .container {
		padding: 30rpx;
	} */
.page-content {
	position: relative;
	padding: 24rpx 24rpx 140rpx;
	box-sizing: border-box;
	min-height: 100vh;
}

.state-box {
	min-height: 480rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 60rpx 40rpx;
	box-sizing: border-box;
	text-align: center;
}

.inline-state {
	min-height: 260rpx;
	background: #fff;
	border-radius: 24rpx;
	margin-bottom: 30rpx;
}

.state-text,
.state-title,
.state-desc {
	margin-top: 20rpx;
}

.state-text,
.state-title {
	font-size: 30rpx;
	color: #333;
	font-weight: 600;
}

.state-desc {
	font-size: 26rpx;
	color: #909399;
}

.state-btn,
.start-btn {
	background: #2563ff;
	color: #fff;
	border-radius: 42rpx;
	font-size: 28rpx;
	padding: 0 48rpx;
	margin-top: 30rpx;
	border: none;
}

.start-banner {
	background: #f6fafe;
	border: 1px solid #447dfd;
	border-radius: 20rpx;
	padding: 28rpx;
	margin-bottom: 30rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.start-info {
	flex: 1;
	padding-right: 20rpx;
}

.start-title {
	display: block;
	font-size: 30rpx;
	font-weight: bold;
	color: #447dfd;
}

.start-desc {
	display: block;
	font-size: 22rpx;
	color: #447dfd;
	margin-top: 8rpx;
}

.start-btn {
	width: 180rpx;
	height: 72rpx;
	line-height: 72rpx;
	padding: 0;
	margin: 0;
}

.photo-scroll {
	width: 100%;
	margin-top: 20rpx;
	white-space: nowrap;
}

.photo-list {
	display: flex;
}

.photo-thumb {
	width: 120rpx;
	height: 120rpx;
	border-radius: 12rpx;
	margin-right: 14rpx;
	background: #f2f3f5;
}

.tip-box {
	display: flex;
	align-items: center;
	background: #e8f9ee;
	padding: 24rpx 30rpx;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	border: 1rpx solid #b2e8c4;
	position: absolute;
	top: 20rpx;
	left: 60rpx;
	right: 60rpx;
}

.tip-text {
	font-size: 30rpx;
	color: #208943;
	margin-left: 12rpx;
	flex: 1;
}

.close-tip {
	font-size: 32rpx;
	color: #666;
	padding: 0 10rpx;
}

.patient-card {
	background: #fff;
	border-radius: 24rpx;
	padding: 40rpx;
	margin-bottom: 30rpx;
}

.card-header {
	display: flex;
	align-items: center;
	margin-bottom: 30rpx;
}

.avatar {
	width: 110rpx;
	height: 110rpx;
	background: #f3e8fc;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 24rpx;
}

.row-name {
	display: flex;
	align-items: center;
}

.name {
	font-size: 36rpx;
	font-weight: bold;
	color: #111;
}

.age {
	font-size: 28rpx;
	color: #909399;
	margin-left: 12rpx;
}

.status-text {
	font-size: 26rpx;
	color: #909399;
	margin-top: 16rpx;
}

.info-item {
	display: flex;
	align-items: center;
	margin: 20rpx 0;
	font-size: 28rpx;
}

.info-val {
	margin-left: 14rpx;
	color: #909399;
}

.addr-row {
	justify-content: space-between;
}

.addr-left {
	display: flex;
	align-items: center;
}

.nav-btn {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	color: #2563ff;
	font-size: 28rpx;
	flex-shrink: 0;
}

.task-card {
	background: #fff;
	border-radius: 24rpx;
	padding: 40rpx;

}

.card-title {
	font-size: 38rpx;
	font-weight: bold;
	color: #111;
	margin-bottom: 40rpx;
}

.timeline-item {
	display: flex;
	margin-bottom: 48rpx;
	position: relative;
}

.dot {
	width: 36rpx;
	height: 36rpx;
	border-radius: 50%;
	flex-shrink: 0;
	margin-right: 26rpx;
	margin-top: 6rpx;
}

.dot-finish {
	background: #27ae60;
}

.dot-active {
	background: #2563ff;
}

.dot-wait {
	background: #ffffff;
	border: 2rpx #cccccc solid;
}



/* 只有不是最后一条，才渲染竖线 */
.timeline-line::before {
	content: "";
	position: absolute;
	left: 17rpx;
	top: 42rpx;
	width: 2rpx;
	height: calc(100% + 12rpx);
	background: #ddd;
}

.timeline-body {
	flex: 1;
}

.task-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #414040;
	margin-bottom: 16rpx;
}

.text-gray {
	color: #909399;
}

.btn-group {
	display: flex;
	flex-direction: column;
}


.action-btn {
	background: #2563ff;
	color: #fff;
	border-radius: 16rpx;
	padding: 16rpx 32rpx;
	font-size: 30rpx;
	border: none;
}



.form-label {
	font-size: 30rpx;
	color: #333;
	margin: 24rpx 0 12rpx;
}

.textarea {
	width: 100%;
	min-height: 160rpx;
	background: #f7f8fa;
	border-radius: 20rpx;
	padding: 24rpx;
	font-size: 30rpx;
	box-sizing: border-box;
}

.picker-box {
	background: #f7f8fa;
	border-radius: 20rpx;
	padding: 0 24rpx;
	height: 80rpx;
	line-height: 80rpx;
	font-size: 30rpx;
	border: 2rpx solid #ddd;
}

.radio-group {
	display: flex;
	margin: 20rpx 0;
}

.radio-item {
	flex: 1;
	text-align: center;
	padding: 18rpx 0;
	border: 2rpx solid #ddd;
	font-size: 25rpx;
	font-weight: bold;
}

.radio-item.active {
	background: #27ae60;
	color: #fff;
	border-color: #27ae60;
}

.submit-btn {
	width: 100%;
	background: #27ae60;
	color: #fff;
	/* border-radius: 20rpx; */
	/* padding: 22rpx 0; */
	font-size: 25rpx;
	border: none;
	font-weight: bold;
	height: 80rpx;
	line-height: 80rpx;
	/* border: 2px solid #27ae60; */
	/* margin-top: 20rpx; */
}

.purple-btn {
	background: #2563ff;
	color: #fff;
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 25rpx;
	border: none;
	font-weight: bold;
	height: 80rpx;
	line-height: 80rpx;
	/* border: 2px solid #2563ff; */
}

.done-row {
	display: flex;
	align-items: center;
	height: calc(80rpx - 4px);
	line-height: 80rpx;
	padding: 0 10px;
}

.done-text {
	color: #27ae60;
	font-size: 25rpx;
	margin-left: 10rpx;
}

.purple-btn[disabled] {
	background-color: #d4a0ff !important; //禁用浅紫色
	color: #fff !important;
	border: 0 !important;
}

.submit-btn[disabled] {
	background-color: #7fe2a7 !important; //禁用浅紫色
	color: #fff !important;
	border: 0 !important;
}

.tab-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: #fff;
	display: flex;
	padding: 16rpx 0;
	border-top: 1rpx #eee solid;
}

.tab-item {
	flex: 1;
	text-align: center;
	font-size: 24rpx;
	color: #999;
}

.tab-active {
	color: #2563ff;
}

.radius-15 {
	border-radius: 10rpx;
}



.purple-btn .u-icon {
	margin-right: 5px;
}
</style>
