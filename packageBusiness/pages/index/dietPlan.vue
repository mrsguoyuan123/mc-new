<template>
    <view>
        <view class="status-bar" :style="{ height: (statusBarHeight || 0) + 'px' }"></view>
        <view class="custom-nav" :style="{ top: statusBarHeight + 'px' }">

            <view class="nav-back" @click="handleBack()">
                <u-icon name="arrow-left" color="#222" size="36rpx"></u-icon>
            </view>
            <view class="title-wrap">
                <view class="main-title">饮食六餐</view>
                <view class="nav-sub-title">术后康复期分餐指导 · 文字、图片、视频</view>
            </view>
            <view class="menu-space" :style="{ width: menuButton.width + 'px' }"></view>
        </view>


        <view class="diet-six-meal">
            <!-- 顶部提示卡片 -->
            <view class="tip-card">
                <view class="tip-icon">
                    <u-icon name="heart" color="#18b566" size="48rpx"></u-icon>
                </view>
                <view class="tip-content">
                    <view class="tip-title">少量多餐，循序渐进</view>
                    <view class="tip-desc">如出现恶心、腹胀、吞咽困难或血糖异常，请暂停调整并联系健康管理团队。</view>
                </view>
            </view>

            <!-- 横向标签 -->
            <scroll-view scroll-x class="tab-scroll">
                <view class="tab-list">
                    <view v-for="item in mealList" :key="item.key" class="tab-item"
                        :class="{ active: currentKey === item.key }" @click="selectMeal(item.key)">
                        {{ item.label }}
                    </view>
                </view>
            </scroll-view>

            <!-- 当前选中餐内容 -->
            <view v-if="currentMeal" class="meal-panel card-white">
                <view class="meal-img-wrap">
                    <block v-if="currentMedia">
                        <video v-if="currentMedia.mediaType === 'VIDEO'" class="meal-img" :src="currentMedia.url"
                            controls show-center-play-btn object-fit="contain"></video>
                        <image v-else class="meal-img" :src="currentMedia.url" mode="aspectFill"
                            @click="previewMealImage" />

                        <template v-if="mealMediaList.length > 1">
                            <view class="media-switch media-prev" @click="switchMedia(-1)">
                                <u-icon name="arrow-left" color="#fff" size="30rpx"></u-icon>
                            </view>
                            <view class="media-switch media-next" @click="switchMedia(1)">
                                <u-icon name="arrow-right" color="#fff" size="30rpx"></u-icon>
                            </view>
                        </template>
                        <view v-if="mealMediaList.length > 1" class="media-index">
                            {{ currentMediaIndex + 1 }} / {{ mealMediaList.length }}
                        </view>
                    </block>
                    <view v-else class="media-empty">
                        <u-icon name="photo" color="#b8c2d5" size="56rpx"></u-icon>
                        <text>暂无图片或视频</text>
                    </view>
                </view>

                <view class="meal-info">
                    <view class="meal-tag">{{ currentMeal.label }}</view>
                    <view class="row-time">
                        <u-icon name="clock" color="#999" size="28rpx"></u-icon>
                        <text class="time-text">{{ currentMeal.time }}</text>
                    </view>
                </view>

                <view class="meal-title">{{ currentMeal.title }}</view>
                <view class="meal-desc">{{ currentMeal.content }}</view>


            </view>
            <view class="suggest-card  card-white">
                <view class="suggest-title">
                    <u-icon name="info-circle" color="#409eff" size="28rpx"></u-icon>
                    <text>本餐建议</text>
                </view>
                <view class="suggest-item" v-for="(line, idx) in tipLines" :key="idx">
                    <!-- <text class="arrow">></text> -->
                    <u-icon name="arrow-right" color="#0f9b58" size="20rpx"></u-icon>

                    <text>{{ line }}</text>
                </view>
            </view>
            <!-- 底部提示 -->
            <view class="bottom-tip">
                <u-icon name="camera" color="#0066cc" size="32rpx"></u-icon>
                <text>可在“健康管理中心 > 饮食分析”拍照上传本餐，团队会结合记录进行营养评估。</text>
            </view>
        </view>

        <myTabbar :current="1"></myTabbar>
    </view>
</template>

<script>
import myTabbar from '@/components/myTabbar.vue'
import { getPatientsByIDietApi, buildFileAccessUrl } from '@/api/frontApikit.js'
import { mapState } from 'vuex'
export default {
    components: {
        myTabbar
    },
    data() {
        return {
            id: '',
            mealList: [],
            currentKey: 'breakfast',
            currentMediaIndex: 0
        }
    },
    computed: {
        ...mapState([
            'statusBarHeight',
            'menuButton',
            'safeMenuWidth'
        ]),
        currentMeal() {
            return this.mealList.find(m => m.key === this.currentKey) || null
        },
        mealMediaList() {
            if (!this.currentMeal || !Array.isArray(this.currentMeal.media)) return []
            return this.currentMeal.media.filter(item => item && item.url).map(item => ({
                mediaType: String(item.mediaType || '').toUpperCase() === 'VIDEO' ? 'VIDEO' : 'IMAGE',
                url: this.getFullImgUrl(item.url)
            }))
        },
        currentMedia() {
            return this.mealMediaList[this.currentMediaIndex] || null
        },
        tipLines() {
            if (!this.currentMeal?.tips) return []
            return this.currentMeal.tips.split('\n')
        }
    },
    onLoad() {
        const userInfo = this.readCurrentUser()
        this.id = userInfo.userId
        this.getData()
    },
    methods: {
        handleBack() {
            this.$backOrGoHome()
        },
        getFullImgUrl(url) {
            return buildFileAccessUrl(url)
        },
        selectMeal(key) {
            this.currentKey = key
            this.currentMediaIndex = 0
        },
        switchMedia(step) {
            const total = this.mealMediaList.length
            if (total <= 1) return
            this.currentMediaIndex = (this.currentMediaIndex + step + total) % total
        },
        previewMealImage() {
            if (!this.currentMedia) return
            const urls = this.mealMediaList
                .filter(item => item.mediaType === 'IMAGE')
                .map(item => item.url)
            if (!urls.length) return
            uni.previewImage({
                current: this.currentMedia.url,
                urls
            })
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
        async getData() {
            try {
                if (!this.id) {
                    console.warn('id为空，跳过请求')
                    return
                }
                const res = await getPatientsByIDietApi({ id: this.id })

                // 只保留 enabled=true 的
                this.mealList = res.meals;

                // 默认选中第一条
                if (this.mealList.length) {
                    this.currentKey = this.mealList[0].key
                }

            } catch (e) {
                console.log('报错：', e)
            }
        }
    }
}
</script>

<style scoped>
.diet-six-meal {

    background-color: #f7f8fa;
    min-height: 100vh;
    padding: 0 30rpx 120rpx;
    padding-top: calc(var(--status-bar, 0px) + 88rpx);
    box-sizing: border-box;
}

.header {
    display: flex;
    align-items: center;
    padding: 30rpx;
    background: #fff;
}

.back {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 10rpx;
}

.main-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #222;
}

.nav-sub-title {
    font-size: 24rpx;
    color: #888;
    margin-top: 6rpx;
}

.tip-card {
    margin: 30rpx 0;
    padding: 30rpx;
    border-radius: 20rpx;
    background: linear-gradient(135deg, #ecfbf3, #f2fdf5);
    display: flex;
    gap: 20rpx;
    border: 1rpx solid #d8f4e4;
    align-items: center;
}

.tip-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    background: #fff;
    border-radius: 10px;
    width: 100rpx;
    height: 100rpx;
    flex: 0 0 auto;
    flex-shrink: 0;
    box-sizing: border-box;
}

.tip-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #0b7c48;
    margin-bottom: 10rpx;
}

.tip-desc {
    font-size: 26rpx;
    color: #108c52;
    line-height: 1.6;
}

.tab-scroll {
    white-space: nowrap;
    /* padding: 0 30rpx; */
}

.tab-list {
    display: flex;
    gap: 20rpx;
}

.tab-item {
    padding: 16rpx 20rpx;
    border-radius: 10rpx;
    background: #fff;
    font-size: 22rpx;
    color: #444;
    white-space: nowrap;
}

.tab-item.active {
    background: #0f9b58;
    color: #fff;
}

.meal-panel {
    margin: 30rpx 0;
    background: #fff;
    border-radius: 24rpx;
    overflow: hidden;
}

.meal-img-wrap {
    position: relative;
    width: 100%;
    height: 360rpx;
    background: #f4f5f7;
}

.meal-img {
    display: block;
    width: 100%;
    height: 100%;
}

.media-switch {
    position: absolute;
    top: 50%;
    z-index: 2;
    width: 64rpx;
    height: 64rpx;
    margin-top: -32rpx;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.42);
    display: flex;
    align-items: center;
    justify-content: center;
}

.media-prev {
    left: 20rpx;
}

.media-next {
    right: 20rpx;
}

.media-index {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    padding: 6rpx 16rpx;
    border-radius: 999rpx;
    background: rgba(0, 0, 0, 0.42);
    color: #fff;
    font-size: 22rpx;
    line-height: 32rpx;
}

.media-empty {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14rpx;
    color: #9aa5b3;
    font-size: 24rpx;
}

.meal-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 30rpx 0;
}

.meal-tag {
    padding: 8rpx 16rpx;
    background: #ecfbf3;
    color: #0f9b58;
    border-radius: 999rpx;
    font-size: 24rpx;
}

.row-time {
    display: flex;
    align-items: center;
    gap: 8rpx;
    color: #999;
    font-size: 26rpx;
}

.meal-title {
    padding: 16rpx 30rpx 10rpx;
    font-size: 24rpx;
    font-weight: 600;
}

.meal-desc {
    padding: 0 30rpx 24rpx;
    font-size: 22rpx;
    color: #666;
    line-height: 1.6;
}

.suggest-card {
    /* margin: 0 30rpx 30rpx; */
    /* background: #f4f8ff; */
    border-radius: 20rpx;
    padding: 30rpx;
}

.suggest-title {
    display: flex;
    align-items: center;
    gap: 10rpx;
    font-size: 26rpx;
    /* font-weight: 600; */
    margin-bottom: 20rpx;
}

.suggest-item {
    display: flex;
    gap: 10rpx;
    font-size: 22rpx;
    color: #333;
    margin-bottom: 14rpx;
    background-color: #f9fafb;
    border-radius: 10rpx;
    padding: 15rpx 20rpx;
}

.arrow {
    color: #0f9b58;
}

.bottom-tip {
    margin: 30rpx 0;
    padding: 24rpx;
    background: #eef6ff;
    border-radius: 10rpx;
    font-size: 24rpx;
    color: #004c99;
    display: flex;
    gap: 12rpx;
    line-height: 1.6;
}

.card-white {
    background-color: #fff;
    border-radius: 20rpx;
}
</style>
