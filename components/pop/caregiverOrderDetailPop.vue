<template>
  <view>
    <view v-if="show" class="popup-mask" @click="$emit('close')"></view>
    <view v-if="show" class="service-detail-popup">
      <view class="header-title">
        <text class="sub-title">{{ serviceTypeText }}</text>
        <view class="close-icon" @click="$emit('close')">
          <u-icon name="close" size="34rpx" color="#999"></u-icon>
        </view>
      </view>
      <view class="top-blue-card">
        <view class="card-row-top">
          <u-tag :text="statusText" :type="statusTagType" size="mini"></u-tag>
          <text class="date-text">{{ booking.serviceDate || '' }}</text>
        </view>
        <view class="user-info-row">
          <view class="icon-box">
            <u-icon name="list" size="20" color="#fff"></u-icon>
          </view>
          <view class="user-text">
            <text class="username">{{ patient.name || '未命名患者' }}</text>
            <view class="user-desc">
              <view>{{ patient.gender || '' }} </view>
              <view>{{ patient.age ? patient.age : '-'  }} </view>

              <view>{{  booking.serviceDate || '' }} </view>
              <view>{{ formatPeriod(booking.period) }} </view>

            
            </view>
          </view>
        </view>
      </view>
      <view class="grid-row">
        <view class="grid-item">
          <u-icon name="clock" size="18" color="#3671f5"></u-icon>
          <view class="item-content">
            <text class="label">服务时间</text>
            <text class="val">{{ getServiceTimeText() }}</text>
          </view>
        </view>
        <view class="grid-item">
          <u-icon name="phone" size="18" color="#3671f5"></u-icon>
          <view class="item-content">
            <text class="label">联系电话</text>
            <text class="val">{{ patient.phone || '暂无' }}</text>
          </view>
        </view>
      </view>
      <view class="grid-row">
        <view class="grid-item">
          <u-icon name="map" size="18" color="#3671f5"></u-icon>
          <view class="item-content">
            <text class="label">医院 / 服务地点</text>
            <text class="val">{{ detail.serviceLocation || '暂无' }}</text>
          </view>
        </view>
        <view class="grid-item">
          <u-icon name="account" size="18" color="#3671f5"></u-icon>
          <view class="item-content">
            <text class="label">集合地点</text>
            <text class="val">{{ detail.meetingPoint || '暂无' }}</text>
          </view>
        </view>
      </view>
      <view class="full-row-item">
        <u-icon name="map" size="18" color="#3671f5"></u-icon>
        <view class="item-content">
          <text class="label">详细地址</text>
          <text class="val">{{ detail.serviceAddress || '暂无' }}</text>
        </view>
      </view>
      <view class="section-wrap">
        <view class="section-title">
          <u-icon name="checkmark-circle" size="18" color="#36b37e"></u-icon>
          <text>服务内容</text>
        </view>
        <view class="content-list">
          <view class="content-line" v-for="(item, idx) in detail.serviceContent" :key="idx">
            <view class="dot"></view>
            <text>{{ item }}</text>
          </view>
          <view v-if="!detail.serviceContent || detail.serviceContent.length === 0">暂无服务内容</view>
        </view>
      </view>
      <view class="section-wrap">
        <view class="section-title warning-title">
          <u-icon name="warning" size="18" color="#f7ba2a"></u-icon>
          <text>注意事项</text>
        </view>
        <view class="notice-box">
          <text>{{ detail.precautions || '暂无' }}</text>
        </view>
      </view>
      <view class="bottom-btn-wrap">
        <u-button type="primary" shape="circle" @click="callPhone">
          <u-icon name="phone" size="18" color="#fff"></u-icon> 联系用户
        </u-button>
      </view>
    </view>
  </view>
</template>

<script>
import { getEscortOrdersByIdApi } from '@/api/frontApikit.js'
export default {
  props: {
    show: {
      type: Boolean,
      default: false
    },
    order: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      patient: {},
      booking: {},
      detail: {},
      loading: false,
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
      statusTagTypeMap: {
        WAIT_ACCEPT: 'warning',
        CONFIRMED: 'primary',
        IN_SERVICE: 'success',
        COMPLETED: 'default',
        CANCELLED: 'error'
      }
    }
  },
  computed: {
    serviceTypeText() {
      return this.serviceTypeMap[this.booking.serviceType] || '陪诊服务'
    },
    statusText() {
      return this.bookingStatusMap[this.booking.status] || this.booking.status || '未知'
    },
    statusTagType() {
      return this.statusTagTypeMap[this.booking.status] || 'default'
    }
  },
  watch: {
    order: {
      immediate: true,
      async handler(val) {
        if (!val || !val.id) {
          this.resetData()
          return
        }
        await this.fetchDetail(val.id)
      }
    }
  },
  mounted() {
    // 不要在这里无参数拉取，交给 watch order
  },
  methods: {
    resetData() {
      this.patient = {}
      this.booking = {}
      this.detail = {}
    },
    async fetchDetail(id) {
      if (this.loading || !id) return
      this.loading = true
      try {
        const data = await getEscortOrdersByIdApi({ id })
        this.detail = data
        this.patient = data.patient || {}
        this.booking = data.booking || {}
      } catch (err) {
        console.error(err)
        uni.showToast({ title: '订单详情加载失败', icon: 'none' })
        this.resetData()
      } finally {
        this.loading = false
      }
    },
    formatPeriod(period) {
      const map = {
        MORNING: '上午',
        AFTERNOON: '下午',
        FULLDAY: '全天'
      }
      return map[String(period || '').toUpperCase()] || ''
    },
    getServiceTimeText() {
      const start = this.booking.startTime
      const end = this.booking.endTime
      if (!start && !end) return '暂无'
      if (start && end) return `${start} ~ ${end}`
      return start || end
    },
    callPhone() {
      if (!this.patient || !this.patient.phone) {
        uni.showToast({ title: '暂无联系号码', icon: 'none' })
        return
      }
      uni.makePhoneCall({
        phoneNumber: this.patient.phone
      })
    }
  }
}
</script>

<style scoped>
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.55);
  z-index: 998;
}
.service-detail-popup {
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 32rpx;
  box-sizing: border-box;
  position: fixed;
  bottom: 0;
  right: 0;
  left: 0;
  z-index: 9999;
  max-height: 85vh;
  overflow-y: auto;
}
.header-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}
.sub-title {
  font-size: 36rpx;
  font-weight: bold;
}
.close-icon {
  padding: 10rpx;
}
.top-blue-card {
  background: linear-gradient(135deg, #3671f5, #2458dd);
  border-radius: 20rpx;
  padding: 32rpx;
  color: #fff;
  margin-bottom: 24rpx;
}
.card-row-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}
.date-text {
  font-size: 24rpx;
}
.user-info-row {
  display: flex;
  align-items: center;
}
.icon-box {
  width: 72rpx;
  height: 72rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}
.username {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
}
.user-desc {

  font-size: 26rpx;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
  opacity: 0.9;
  margin-top: 8rpx;
}
.grid-row {
  display: flex;
  gap: 16rpx;
  margin-bottom: 16rpx;
}
.grid-item {
  flex: 1;
  background: #f7f8fa;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: flex-start;
}
.full-row-item {
  background: #f7f8fa;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: flex-start;
  margin-bottom: 24rpx;
}
.item-content {
  margin-left: 12rpx;
  flex: 1;
}
.label {
  display: block;
  color: #909399;
  font-size: 24rpx;
  margin-bottom: 8rpx;
}
.val {
  display: block;
  font-size: 26rpx;
  color: #222;
}
.section-wrap {
  margin-bottom: 24rpx;
}
.section-title {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}
.warning-title {

}
.content-list {
  background: #edfbf2;
  border-radius: 20rpx;
  padding: 24rpx;
}
.content-line {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  margin-bottom: 12rpx;
}
.content-line:last-child {
  margin-bottom: 0;
}
.dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #36b37e;
  margin-right: 16rpx;
}
.notice-box {
  background: #fff6e8;
  border-radius: 20rpx;
  padding: 24rpx;
  font-size: 30rpx;
  color: #d48806;
  line-height: 1.6;
}
.bottom-btn-wrap {
  margin-top: 20rpx;
}
/* .bottom-btn-wrap .u-button{
   border-radius: 20rpx;
} */
</style>
