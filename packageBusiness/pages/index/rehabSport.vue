<template>
	<view class="rehab-page">
		<!-- <view class="debug-tool" :class="{ collapsed: toolbarCollapsed }">
			<view class="tool-head" @click="toggleToolbar">
				<view class="tool-title">
					<view class="tool-shield"><u-icon name="checkmark-circle" color="#ffffff" size="13"></u-icon></view>
					<text class="tool-title-text">状态快速验证</text>
				</view>
				<view class="tool-action">
					<text>{{ toolbarCollapsed ? '展开工具条' : '收起工具条' }}</text>
					<u-icon :name="toolbarCollapsed ? 'arrow-down' : 'arrow-up'" color="#aebedb" size="13"></u-icon>
				</view>
			</view>
			<scroll-view v-show="!toolbarCollapsed" class="tool-scroll" scroll-x>
				<view class="tool-chips">
					<view v-for="item in scenarios" :key="item.key" class="tool-chip"
						:class="{ active: activeScenario === item.key }" @click.stop="applyScenario(item.key)">
						{{ item.name }}</view>
				</view>
			</scroll-view>
		</view> -->



		<view v-if="toast.visible" class="top-toast" :class="toast.type">
			<view class="toast-icon"><u-icon :name="toast.icon" color="#ffffff" size="15"></u-icon></view>
			<text class="toast-text">{{ toast.text }}</text>
		</view>

		<view class="page-body" :class="{ 'tool-mini': toolbarCollapsed }">
			<view class="section-heading">
				<view class="heading-left">
					<view class="heading-bar"></view>
					<text class="heading-title">健康管理团队为你制定</text>
				</view>
				<view class="date-pill">{{ datePillText }}</view>
			</view>

			<view class="card plan-card">
				<template v-if="hasPlan">
					<view class="plan-top">
						<view>
							<view class="plan-title-row">
								<text class="card-title">今日运动方案</text>
								<text class="today-badge">今日方案</text>
							</view>
							<text class="card-subtitle">{{ surgeryType || '健康管理团队制定' }}</text>
						</view>
						<view class="summary-pill">共 {{ items.length }} 项 · 约 {{ totalMinutes }} 分钟</view>
					</view>
					<view class="progress-box">
						<view class="progress-label">
							<view class="progress-dot"></view>
							<text>今日完成进度：已完成 {{ completedCount }} / {{ items.length }}</text>
						</view>
						<view class="progress-track">
							<view class="progress-inner" :style="{ width: progressPercent + '%' }"></view>
						</view>
					</view>
					<view class="exercise-list">
						<view v-for="item in items" :key="item.id" class="exercise-item"
							:class="{ active: isCurrentItem(item), completed: getItemDisplayStatus(item) === 'COMPLETED' }"
							@click="selectAction(item)">
							<!-- {{ currentActionId }} -->
							<!-- {{ item.id }} -->

							<view class="item-index" :class="statusTheme(getItemDisplayStatus(item))">{{ item.orderNo }}
							</view>
							<view class="item-info">
								<text class="item-name">{{ item.name }}</text>
								<text class="item-dose">剂量：{{ item.dosage }}</text>
							</view>
							<view class="item-right">
								<text class="status-tag" :class="statusTheme(getItemDisplayStatus(item))">{{
									statusText(getItemDisplayStatus(item), item.completedSets, item.targetSets, true)
								}}</text>
								<u-icon name="arrow-right" color="#9aa7ba" size="14"></u-icon>
							</view>
						</view>
					</view>
					<view class="primary-btn start-btn"
						:class="{ disabled: actionLoading || completedCount === items.length }" @click="startTraining">
						<u-icon name="play-right" color="#ffffff" size="16"></u-icon>
						<text>{{ startButtonText }}</text>
					</view>
				</template>
				<template v-else>
					<view class="empty-plan">
						<view class="empty-icon"><u-icon name="calendar" color="#1677ff" size="30"></u-icon></view>
						<text class="empty-title">还没有运动方案</text>
						<text class="empty-desc">请等待健康管理团队制定方案，或联系团队了解进度。</text>
						<view class="button-wrapper-blue" @click="contactTeam">
							<!-- <u-icon name="clock" color="#ffffff" size="16"></u-icon> -->
							<u-icon name="phone" color="#ffffff" size="16"></u-icon>

							<text>联系健康管理团队</text>
						</view>
					</view>
				</template>
			</view>

			<view v-if="hasPlan" id="mediaCard" class="card media-card">
				<view class="card-head">
					<text class="card-title">动作说明</text>
					<view class="small-tabs">
						<view :class="{ active: mediaTab === 'video' }" @click="mediaTab = 'video'">视频</view>
						<view :class="{ active: mediaTab === 'guide' }" @click="mediaTab = 'guide'">图解</view>
					</view>
				</view>
				<view v-if="mediaTab === 'video'" class="video-wrap" :class="{ 'video-empty': !currentVideoUrl }">
					<video v-if="currentVideoUrl && !videoLoadError" style="width: 100%; height: 100%;"
						:src="currentVideoUrl" controls show-center-play-btn object-fit="cover"
						@error="handleVideoError"></video>
					<template v-else>
						<u-icon name="photo" color="#b8c2d5" size="34"></u-icon>
						<text>{{ videoLoadError ? '视频加载失败，请检查网络或视频格式' : '暂无视频' }}</text>
					</template>
				</view>
				<view v-else-if="guideImages.length" class="diagram-panel">
					<swiper class="diagram-swiper" :current="guideIndex" circular
						@change="onGuideSwiperChange" indicator-dots indicator-color="rgba(22,119,255,0.25)"
						indicator-active-color="#1677ff">
						<swiper-item v-for="(img, index) in guideImages" :key="index">
							<view class="diagram-slide">
								<image class="diagram-image" :src="resolveMediaUrl(img)" mode="aspectFit"
									@click="previewGuideImage(index)" @error="handleGuideImageError(img, $event)"></image>
								<view class="diagram-badge">{{ index + 1 }} / {{ guideImages.length }}</view>
							</view>
						</swiper-item>
					</swiper>
				</view>
				<view v-else class="diagram-panel diagram-empty">
					<u-icon name="photo" color="#b8c2d5" size="34"></u-icon>
					<text>暂无图片</text>
				</view>
				<view class="media-name-row">
					<text class="media-name">{{ currentAction ? currentAction.name : '暂无动作' }}</text>
					<view class="link-text" @click="playVideo">
						<!-- <text>查看完整动作</text><u-icon name="arrow-right" color="#1677ff" size="13"></u-icon> -->
					</view>
				</view>
				<text class="media-desc">{{ currentAction ? currentAction.description : '等待健康管理团队配置训练动作。' }}</text>
				<view class="media-footer">
					<text class="config-text">本动作由健康管理团队配置</text>
					<view class="guide-btn" @click="openClinicalGuide">临床康复指引</view>
				</view>
			</view>

			<view v-if="hasPlan" class="card record-card">
				<view class="card-head align-start">
					<view>
						<text class="card-title">训练记录</text>
						<text class="card-subtitle">按照健康管理团队设置的剂量完成</text>
					</view>
					<!-- <view class="small-tabs">
            <view :class="{ active: mode === 'REPS' }" @click="switchMode('REPS')">计数模式</view>
            <view :class="{ active: mode === 'TIMER' }" @click="switchMode('TIMER')">计时模式</view>
          </view> -->
				</view>
				<template v-if="currentAction">
					<view class="current-row">
						<text class="current-label">当前训练动作</text>
						<text class="current-name">{{ currentAction.name }}</text>
					</view>
					<view class="record-content">
						<text class="group-progress">组数进度：第 {{ currentGroup }} 组 / 共 {{ currentAction.targetSets }}
							组</text>
						<view class="group-dots">

							<view v-for="(dot, idx) in groupDots" :key="idx" class="group-dot" :class="{
								finished: dot.finished,
								active: dot.active
							}"></view>
						</view>

						<view class="big-number-box">
							<template v-if="mode === 'REPS'">
								<text class="big-number">{{ currentAction.targetReps || 0 }}</text><text
									class="big-unit">次</text>
							</template>
							<template v-else>
								<text class="big-number time-number">{{ formattedTime(remainingSeconds) }}</text>
							</template>
							<text class="number-tip">{{ mode === 'REPS' ? '每组标准动作次数' : timerStatusText }}</text>
						</view>

						<view v-if="showGroupButton" class="primary-btn record-main"
							:class="{ disabled: !canOperate || (mode === 'REPS' && countPaused) }"
							@click="completeGroup(false)">
							<text>{{ showGroupButtonText }}</text>
						</view>
						<view class="control-row" :class="{ three: mode === 'TIMER' }">
							<view class="light-btn" :class="{ disabled: !canControlAction }" @click="togglePause">
								<u-icon :name="pauseIconName" size="14" color="#d18a00"></u-icon><text>{{
									pauseButtonText }}</text>
							</view>
							<view class="light-btn" :class="{ disabled: !canOperate }" @click="resetTraining">
								<u-icon name="reload" size="14" color="#61708a"></u-icon><text>重置</text>
							</view>
							<view v-if="mode === 'TIMER'" class="small-primary" :class="{ disabled: !canControlAction }"
								@click="completeCurrentAction"><text>完成本项运动</text></view>
						</view>
						<view v-if="mode === 'REPS'" class="primary-btn finish-btn"
							:class="{ disabled: !canControlAction }" @click="completeCurrentAction"><text>完成本项运动</text>
						</view>
						<view class="danger-tip" @click="stopBecauseUnwell">感觉不适，停止训练</view>
					</view>
				</template>
				<view v-else class="record-empty">
					<u-icon name="info-circle" color="#9aa7ba" size="23"></u-icon><text>今日暂无可记录的训练动作</text>
				</view>
			</view>

			<view v-if="hasPlan" class="card finish-card">
				<view class="card-head align-start">
					<view>
						<text class="card-title">{{ completionTitle }}</text>
						<text class="card-subtitle">完成后请填写训练后评估</text>
					</view>
					<view class="progress-pill">已完成 {{ completedCount }} / {{ items.length }} 项</view>
				</view>
				<template v-if="currentAction">
					<view class="status-rows">
						<view class="status-row">
							<text class="current-label">当前动作</text><text class="row-value">{{ currentAction.name
							}}</text>
						</view>
						<view class="status-row">
							<text class="current-label">动作状态</text>
							<text class="status-tag large" :class="statusTheme(currentDisplayStatus)">{{
								statusText(currentDisplayStatus, currentAction.completedSets, currentAction.targetSets,
									false) }}</text>
						</view>
					</view>
					<view v-if="currentDisplayStatus === 'COMPLETED'" class="archive-strip">
						<u-icon name="checkmark-circle-fill" color="#1677ff" size="17"></u-icon>
						<text>该动作训练已达成，训练后评估已归档</text>
					</view>
					<view v-if="currentDisplayStatus === 'PAUSED'" class="warning-box">
						<view class="warning-title">
							<u-icon name="error-circle-fill" color="#d77b00" size="18"></u-icon>
							<text>建议暂停训练，并联系健康管理团队确认</text>
						</view>
						<text class="warning-desc">触发指标：{{ painTriggerText }}。评估结果不显示医学诊断结论，由医护团队跟进。</text>
						<view class="orange-btn" @click="contactTeam">
							<u-icon name="phone" color="#ffffff" size="16"></u-icon><text>联系健康管理团队</text>
						</view>
					</view>
					<view v-if="currentDisplayStatus !== 'COMPLETED'" class="primary-btn assessment-entry"
						@click="openEvaluation">
						<u-icon name="edit-pen" color="#ffffff" size="16"></u-icon><text>填写训练后评估</text>
					</view>
				</template>
				<view v-else class="record-empty finish-empty"><text>暂无完成项需要处理</text></view>
			</view>

			<view v-if="hasPlan" id="assessmentCard" class="card assessment-card">
				<view class="card-head align-start">
					<view>
						<view class="assessment-title-row">
							<text class="card-title">训练后评估</text>
							<text class="backend-badge">由后台配置</text>
						</view>
						<text class="card-subtitle">记录今天的感受，帮助健康管理团队了解恢复情况</text>
					</view>
					<view class="collapse-btn" @click="assessmentExpanded = !assessmentExpanded">
						<text>{{ assessmentExpanded ? '收起' : '展开' }}</text>
						<u-icon :name="assessmentExpanded ? 'arrow-up' : 'arrow-down'" color="#61708a"
							size="14"></u-icon>
					</view>
				</view>

				<view v-show="assessmentExpanded">
					<view class="engine-tip">
						<u-icon name="info-circle" color="#1677ff" size="16"></u-icon>
						<text>配置引擎：支持单选、多选、滑杆、输入、是否、备注；支持 1-8 项动态增删排序、设置必填及异常阈值。</text>
					</view>

					<view class="form-block" v-for="(question, qIndex) in evalConfig" :key="question.id">
						<view class="form-title">
							<text class="form-no">{{ qIndex + 1 }}.</text>
							<text class="form-label">{{ question.title }}</text>
							<text v-if="question.required" class="required">必填</text>
						</view>

						<!-- 数值滑块 -->
						<block v-if="question.type === 'NUMERIC'">
							<view class="scale-row">
								<text>{{ question.minLabel }}</text>
								<text class="score-bubble">{{ form[question.id] }} 分</text>
								<text class="danger-text">{{ question.maxLabel }}</text>
							</view>
							<slider class="pain-slider" :value="form[question.id]" :min="question.min"
								:max="question.max" :step="question.step" activeColor="#1677ff"
								backgroundColor="#d9deea" block-size="24" @changing="onSliderChanging($event, question)"
								@change="onSliderChange($event, question)" />
							<view class="threshold-row">
								<text>异常预警阈值：≥ {{ question.abnormalThreshold }} 分</text>
							</view>
						</block>

						<!-- 单选 -->
						<block v-else-if="question.type === 'SINGLE'">
							<view class="option-row">
								<view v-for="option in question.options" :key="option.value" class="option-btn"
									:class="{ active: form[question.id] === option.value }"
									@click="chooseOption(question, option)">
									{{ option.label }}
								</view>
							</view>
						</block>

						<!-- 多选（修复：form 是数组） -->
						<block v-else-if="question.type === 'MULTIPLE'">
							<view class="option-row">
								<view v-for="option in question.options" :key="option.value" class="option-btn"
									:class="{ active: (form[question.id] || []).includes(option.value) }"
									@click="toggleMultiOption(question, option)">
									{{ option.label }}
								</view>
							</view>
						</block>

						<!-- 文本输入 -->
						<block v-else-if="question.type === 'TEXT'">
							<textarea class="text-input" v-model="form[question.id]" placeholder="请输入"
								auto-height></textarea>
						</block>

						<!-- 是否 -->
						<block v-else-if="question.type === 'YESNO'">
							<view class="option-row">
								<view class="option-btn" :class="{ active: form[question.id] === true }"
									@click="chooseYesNo(question, true)">是</view>
								<view class="option-btn" :class="{ active: form[question.id] === false }"
									@click="chooseYesNo(question, false)">否</view>
							</view>
						</block>
					</view>

					<view class="textarea-block">
						<text class="textarea-label">还有什么想告诉健康管理团队？（选填）</text>
						<textarea v-model="form.note" class="note-input" maxlength="200"
							placeholder="记录训练后的感受、疑问或希望医护确认的内容" placeholder-class="note-placeholder" />
					</view>

					<view v-if="hasAbnormal" class="inline-warning">
						<view class="warning-title">
							<u-icon name="error-circle-fill" color="#d77b00" size="18"></u-icon>
							<text>建议暂停训练，并联系健康管理团队确认</text>
						</view>
						<text class="warning-desc">触发指标：{{ painTriggerText }}。评估结果不显示医学诊断结论，由医护团队跟进。</text>
						<view class="orange-btn" @click="contactTeam">
							<u-icon name="phone" color="#ffffff" size="16"></u-icon><text>联系健康管理团队</text>
						</view>
					</view>

					<view class="assessment-actions">
						<view class="ghost-btn" @click="saveDraft">稍后填写 / 返回今日方案</view>
						<view class="primary-btn save-btn" @click="saveEvaluation"><text>保存评估</text></view>
					</view>
				</view>
			</view>

			<view v-if="hasPlan" class="card week-card">
				<view class="card-head">
					<text class="card-title">本周完成率</text>
					<view class="week-pill">本周</view>
				</view>
				<view class="week-summary">
					<view class="ring" :style="{ background: ringBackground }">
						<view class="ring-inner">
							<text class="ring-percent">{{ weeklyStats.completionRate }}%</text>
						</view>
					</view>
					<view class="week-text">

						<text class="week-count">完成 {{ weeklyStats.completedDays }} / {{ weeklyStats.totalDays }}
							次</text>
						<text class="week-compare">{{ weeklyStats.trendText }}</text>
					</view>
					<view class="trend-line">
						<view class="trend-dot dot-a"></view>
						<view class="trend-dot dot-b"></view>
						<view class="trend-dot dot-c"></view>
					</view>
				</view>
				<view class="week-calendar">
					<view v-for="day in weeklyStats.dailyRecords" :key="day.dateStr" class="day-col"
						:class="{ today: day.isToday }">
						<text class="day-name">{{ day.dayName }}</text>
						<view class="day-dot" :class="{ done: day.completed }">
							<u-icon v-if="day.completed" name="checkmark" color="#ffffff" size="11"></u-icon>
						</view>
						<text class="day-date">{{ day.dateStr }}</text>
					</view>
				</view>
				<view class="week-footer">
					<text>不设排名与打卡刺激，遵循术后生理节律</text>
					<view class="link-text" @click="showToast('本周康复节律已归档，可在健康档案查看详情。', 'info')">
						<text>查看详情</text><u-icon name="arrow-right" color="#1677ff" size="13"></u-icon>
					</view>
				</view>
			</view>

			<view class="button-wrapper u-flex flex-center font-s" @click="tomyGroup()">
				<text class="custom-icon custom-icon-navigation icon-bold"
					style="color:#155DFC;margin-right: 5px;"></text>
				同步到我的私人医生团队
			</view>
			<!-- <text class="disclaimer">本测评与训练计划仅为健康筛查及术后康复参考，不构成医疗诊断。模板内容，最终以健康管理团队后台配置为准。</text> -->
		</view>

		<view v-if="warningVisible" class="modal-mask" @click="warningVisible = false">
			<view class="warning-modal" @click.stop>
				<view class="modal-icon">
					<u-icon name="error-circle-fill" color="#f08a00" size="38"></u-icon>
				</view>
				<text class="modal-title">评估异常提醒</text>
				<text class="modal-desc">建议暂停训练，并联系健康管理团队确认。</text>
				<text class="modal-meta">触发指标：{{ abnormalReasons }}</text>
				<view class="modal-actions">
					<view class="ghost-btn modal-button" @click="warningVisible = false">先返回</view>
					<view class="orange-btn modal-button" @click="contactTeam">
						<u-icon name="phone" color="#ffffff" size="16"></u-icon><text>联系医护</text>
					</view>
				</view>
			</view>
		</view>
		<u-toast ref="uToast"></u-toast>


	</view>
</template>

<script>
import {
	getMeExercisePlanApi as fetchMeExercisePlanApi,
	postMeExerciseItemsByIdCompleteSetApi as completeExerciseSetApi,
	postMeExerciseItemsByIdFinishApi as finishExerciseItemApi,
	postMeExerciseItemsByIdPauseApi as pauseExerciseItemApi,
	postMeExerciseItemsByIdEvaluationApi as submitExerciseEvaluationApi,
	getMeExerciseEvalConfigApi
} from '@/api/frontApikit.js'

const MEDIA_API_ORIGIN = 'https://followup.ijunyuan.cn'
const MEDIA_API_BASE = MEDIA_API_ORIGIN + '/api/v1'

function parseMediaJson(value) {
	if (typeof value !== 'string') return value
	var text = value.trim()
	if (!text || (text.charAt(0) !== '{' && text.charAt(0) !== '[')) return value
	try {
		return JSON.parse(text)
	} catch (error) {
		return value
	}
}

function extractMediaRef(value) {
	value = parseMediaJson(value)
	if (value === null || value === undefined) return ''
	if (typeof value === 'string') return value.trim()
	if (typeof value !== 'object') return ''
	if (value.dir && value.filename && !value.url && !value.fileUrl) {
		return String(value.dir).replace(/\/+$/, '') + '/' + value.filename
	}
	var keys = ['videoUrl', 'imageUrl', 'mediaUrl', 'fileUrl', 'accessUrl', 'downloadUrl',
		'previewUrl', 'fullUrl', 'url', 'src', 'image', 'img', 'video', 'filePath', 'path',
		'fileName', 'filename', 'fileKey']
	for (var i = 0; i < keys.length; i += 1) {
		if (value[keys[i]] !== undefined && value[keys[i]] !== null) {
			var ref = extractMediaRef(value[keys[i]])
			if (ref) return ref
		}
	}
	var nestedKeys = ['data', 'file', 'media', 'resource']
	for (var j = 0; j < nestedKeys.length; j += 1) {
		if (value[nestedKeys[j]] && value[nestedKeys[j]] !== value) {
			var nestedRef = extractMediaRef(value[nestedKeys[j]])
			if (nestedRef) return nestedRef
		}
	}
	return ''
}

function normalizeMediaUrl(value) {
	var ref = extractMediaRef(value)
	if (!ref || ref.charAt(0) === '{' || ref.charAt(0) === '[') return ''
	if (/^\/\//.test(ref)) ref = 'https:' + ref
	ref = ref.replace(/^https?:\/\/115\.159\.151\.158:8081(?=\/api\/v1\/files\/)/i, MEDIA_API_ORIGIN)
	ref = ref.replace(/^http:\/\/followup\.ijunyuan\.cn(?=\/api\/v1\/)/i, MEDIA_API_ORIGIN)
	if (/^(https?|wxfile|blob|data|file|cloud):/i.test(ref)) return ref
	if (/^[a-zA-Z]:[\\/]/.test(ref)) return ref
	if (/^\/static\//i.test(ref)) return ref
	if (/^@?\/?static\//i.test(ref)) return '/' + ref.replace(/^@?\//, '')
	if (/^\.{1,2}\//.test(ref)) return ref
	ref = ref.replace(/\\/g, '/')
	if (/^\/?api\/v1\/files\//i.test(ref)) {
		return MEDIA_API_ORIGIN + '/' + ref.replace(/^\/+/, '')
	}
	if (/^\/?files\//i.test(ref)) {
		return MEDIA_API_BASE + '/' + ref.replace(/^\/+/, '')
	}
	if (ref.charAt(0) === '/') return MEDIA_API_BASE + ref
	return MEDIA_API_BASE + '/files/' + ref.replace(/^\/+/, '')
}

function isStepImageRef(value) {
	var ref = extractMediaRef(value)
	if (!ref) return false
	if (/\.(?:mp4|m3u8|mov|m4v|webm|avi|3gp)(?:[?#]|$)/i.test(ref)) return false
	if (/^(https?:|wxfile:|blob:|data:image|file:|cloud:|\/?files\/|static\/|@\/|\.{1,2}\/)/i.test(ref)) return true
	if (/^[a-zA-Z]:[\\/]/.test(ref)) return true
	return /\.(?:png|jpe?g|gif|webp|bmp|svg|heic|heif)(?:[?#]|$)/i.test(ref)
}

function isVideoRef(value) {
	var ref = extractMediaRef(value)
	return /\.(?:mp4|m3u8|mov|m4v|webm|avi|3gp)(?:[?#]|$)/i.test(ref)
}

/**
 * 创建训练评估表单默认值
 * @returns {Object} 评估表单对象
 */
function normalizeEvalType(type) {
	var raw = type ? String(type).toLowerCase() : ''
	if (raw === 'slider' || raw === 'number' || raw === 'numeric') return 'NUMERIC'
	if (raw === 'radio' || raw === 'single') return 'SINGLE'
	if (raw === 'checkbox' || raw === 'multiple') return 'MULTIPLE'
	if (raw === 'textarea' || raw === 'text') return 'TEXT'
	if (raw === 'boolean' || raw === 'yesno') return 'YESNO'
	return 'TEXT'
}

function normalizeEvalField(field) {
	field = field || {}
	var normalized = {}
	Object.keys(field).forEach(function (key) { normalized[key] = field[key] })
	normalized.type = normalizeEvalType(field.type)
	normalized.options = Array.isArray(field.options) ? field.options : []
	normalized.required = field.required === true
	return normalized
}

function normalizeEvalConfig(config) {
	var list = Array.isArray(config) ? config : []
	return list.filter(function (field) { return field && field.id }).map(normalizeEvalField)
}

function createForm(config) {
  const form = { note: '' }
  ; (config || []).forEach(function (question) {
    if (!question || !question.id) return
    const type = question.type
    if (type === 'NUMERIC') {
      // 数值滑块，默认取 min
      form[question.id] = question.min ?? 0
    } else if (type === 'SINGLE') {
      // 单选，可选默认第一个，也可以改成 null
      const options = Array.isArray(question.options) ? question.options : []
      form[question.id] = options.length ? options[0].value : null
    } else if (type === 'MULTIPLE') {
      // 多选初始空数组
      form[question.id] = []
    } else if (type === 'TEXT') {
      // 文本初始空串
      form[question.id] = ''
    } else if (type === 'YESNO') {
      // 是否，默认 null（不选中）
      form[question.id] = null
    }
  })
  return form
}


/**
 * 空周统计结构
 * @returns {Object}
 */
function createEmptyWeeklyStats() {
	return {
		completionRate: 0,
		completedDays: 0,
		totalDays: 0,
		trendText: '',
		dailyRecords: []
	}
}

function normalizeDailyRecord(day) {
	day = day || {}
	return {
		dayName: day.dayName || '',
		dateStr: day.dateStr || '',
		completed: !!day.completed,
		isToday: !!day.isToday
	}
}

function normalizeWeeklyStats(stats) {
	stats = stats || {}
	return {
		completionRate: Number(stats.completionRate || 0),
		completedDays: Number(stats.completedDays || 0),
		totalDays: Number(stats.totalDays || 0),
		trendText: stats.trendText || '',
		dailyRecords: Array.isArray(stats.dailyRecords) ? stats.dailyRecords.map(normalizeDailyRecord) : []
	}
}

function createEmptyEvaluation() {
	return {
		isAbnormal: false,
		abnormalReasons: [],
		itemStatus: ''
	}
}

function normalizeEvaluationResult(result) {
	result = result || {}
	var statusList = ['PENDING', 'NEED_EVAL', 'COMPLETED', 'PAUSED']
	return {
		isAbnormal: !!result.isAbnormal,
		abnormalReasons: Array.isArray(result.abnormalReasons) ? result.abnormalReasons.slice() : [],
		itemStatus: statusList.indexOf(result.itemStatus) !== -1 ? result.itemStatus : ''
	}
}

function normalizeVideoUrl(item) {
	item = item || {}
	var mediaType = item.mediaType ? String(item.mediaType).toUpperCase() : ''
	var directKeys = ['videoUrl', 'video', 'videoPath', 'mediaFileUrl']
	for (var i = 0; i < directKeys.length; i += 1) {
		if (item[directKeys[i]]) {
			var direct = normalizeMediaUrl(item[directKeys[i]])
			if (direct) return direct
		}
	}
	if (item.mediaUrl) {
		var mediaUrl = normalizeMediaUrl(item.mediaUrl)
		var isVideoType = mediaType.indexOf('VIDEO') !== -1
		var isImageType = mediaType.indexOf('IMAGE') !== -1
		if (mediaUrl && (isVideoType || (!isImageType && isVideoRef(item.mediaUrl)))) return mediaUrl
	}
	var action = item.action || item.exerciseAction || item.libraryAction
	if (action && action !== item && typeof action === 'object') {
		var actionVideo = normalizeVideoUrl(action)
		if (actionVideo) return actionVideo
	}
	return null
}

function normalizeGuideImages(item) {
	item = item || {}
	var result = []
	var mediaType = item.mediaType ? String(item.mediaType).toUpperCase() : ''
	if (item.mediaUrl) {
		var mediaUrl = normalizeMediaUrl(item.mediaUrl)
		var isVideoType = mediaType.indexOf('VIDEO') !== -1
		if (mediaUrl && !isVideoType && !isVideoRef(item.mediaUrl)) result.push(mediaUrl)
	}
	if ((!mediaType || mediaType.indexOf('IMAGE') !== -1) && item.imageUrl) {
		var imageUrl = normalizeMediaUrl(item.imageUrl)
		if (imageUrl && result.indexOf(imageUrl) === -1) result.push(imageUrl)
	}

	function appendSource(value, fromSteps) {
		value = parseMediaJson(value)
		if (value === null || value === undefined || value === '') return
		var list = Array.isArray(value) ? value : [value]
		list.forEach(function (entry) {
			if (fromSteps && !isStepImageRef(entry)) return
			var ref = normalizeMediaUrl(entry)
			if (ref && !isVideoRef(ref) && result.indexOf(ref) === -1) result.push(ref)
		})
	}

	appendSource(item.guideImages, false)
	appendSource(item.imageUrls, false)
	appendSource(item.images, false)
	appendSource(item.pictures, false)
	appendSource(item.photos, false)
	appendSource(item.steps, true)
	appendSource(item.stepsJson, true)
	var action = item.action || item.exerciseAction || item.libraryAction
	if (action && action !== item && typeof action === 'object') {
		var actionImages = normalizeGuideImages(action)
		actionImages.forEach(function (image) {
			if (result.indexOf(image) === -1) result.push(image)
		})
	}
	return result
}

function normalizeExerciseItem(item) {
	item = item || {}
	return {
		id: item.id === undefined || item.id === null ? '' : item.id,
		createTime: item.createTime || null,
		updateTime: item.updateTime || null,
		deleted: item.deleted === undefined ? 0 : item.deleted,
		planId: item.planId || null,
		orderNo: Number(item.orderNo || 0),
		name: item.name || '',
		dosage: item.dosage || '',
		mode: item.mode === 'REPS' ? 'REPS' : 'TIMER',
		targetSets: Number(item.targetSets || 0),
		targetReps: item.targetReps === null || item.targetReps === undefined ? null : Number(item.targetReps),
		targetDurationSec: item.targetDurationSec === null || item.targetDurationSec === undefined ? null : Number(item.targetDurationSec),
		completedSets: Number(item.completedSets || 0),
		status: ['PENDING', 'NEED_EVAL', 'COMPLETED', 'PAUSED'].indexOf(item.status) !== -1 ? item.status : 'PENDING',
		completedAt: item.completedAt || null,
		description: item.description || '',
		videoUrl: normalizeVideoUrl(item),
		guideImages: normalizeGuideImages(item),
		evaluation: item.evaluation ? normalizeEvaluationResult(item.evaluation) : createEmptyEvaluation()
	}
}

function normalizeExercisePlan(plan) {
	if (!plan) return null
	return {
		planId: plan.planId || '',
		surgeryType: plan.surgeryType || '',
		generateTime: plan.generateTime || '',
		items: Array.isArray(plan.items) ? plan.items.map(normalizeExerciseItem) : [],
		weeklyStats: normalizeWeeklyStats(plan.weeklyStats)
	}
}

export default {
	data() {
		return {
			generateTime: '',
			items: [],
			planId: '',
			surgeryType: '',
			weeklyStats: createEmptyWeeklyStats(),
			toolbarCollapsed: false,
			activeScenario: 'default',

			scenarios: [{
				key: 'default',
				name: '默认流程'
			},
			{
				key: 'noPlan',
				name: '状态1：无运动方案'
			},
			{
				key: 'allDone',
				name: '状态2：今日已完成'
			},
			{
				key: 'pendingEvaluation',
				name: '状态3：评估未完成'
			},
			{
				key: 'abnormal',
				name: '状态4：异常评估'
			}
			],
			hasPlan: true,
			currentActionId: '',
			currentGroup: 1,
			mode: 'TIMER',
			countPaused: false,
			running: false,
			remainingSeconds: 0,
			timer: null,
			actionLoading: false,
			mediaTab: 'video',
			guideIndex: 0,
			videoLoadError: false,
			assessmentExpanded: true,
			warningVisible: false,
			activeTab: 'health',
			form: createForm(),
			evalConfig: [],
			toast: {
				visible: false,
				text: '已暂存，您可以稍后返回今日方案继续填写',
				type: 'info',
				icon: 'info-circle'
			},
			toastTimer: null,

		}
	},
	computed: {
		datePillText: function () {
			return this.generateTime ? '今日方案 · ' + this.formatDate(this.generateTime, 'MM月DD日') : '今日方案'
		},
		isCurrentItem: function () {
			var self = this
			return function (item) {
				return !!item && String(item.id) === String(self.currentActionId)
			}
		},
		startButtonText: function () {
			if (this.actionLoading) return '加载中...'
			return this.completedCount === this.items.length ? '今日运动已完成' : '开始今日运动'
		},
		coverClass: function () {
			if (!this.currentAction) return ''
			var name = this.currentAction.name || ''
			if (name.indexOf('呼吸') !== -1) return 'cover-breath'
			if (name.indexOf('步') !== -1) return 'cover-walk'
			return 'cover-rehab'
		},
		guideImages: function () {
			return this.currentAction && Array.isArray(this.currentAction.guideImages)
				? this.currentAction.guideImages
				: []
		},
		currentVideoUrl: function () {
			return this.currentAction ? normalizeMediaUrl(this.currentAction.videoUrl) : ''
		},
		showGroupButtonText: function () {
			if (!this.currentAction) return '完成这一组'
			return this.currentGroup >= this.currentAction.targetSets ? '完成本项运动' : '完成这一组'
		},
		/**
		 * 获取当前选中动作
		 * @returns {Object|null} 当前动作对象
		 */
		currentAction: function () {
			for (var i = 0; i < this.items.length; i += 1) {
				if (String(this.items[i].id) === String(this.currentActionId)) {
					return this.items[i]
				}
			}
			return null
		},
		currentEvaluationStatus: function () {
			return this.currentAction && this.currentAction.evaluation ?
				this.currentAction.evaluation.itemStatus : ''
		},
		currentDisplayStatus: function () {
			return this.getItemDisplayStatus(this.currentAction)
		},
		/**
		 * 统计已完成动作数量
		 * @returns {Number} 已完成数量
		 */
		completedCount: function () {
			return this.items.filter((function (item) {
				return this.getItemDisplayStatus(item) === 'COMPLETED'
			}).bind(this)).length
		},
		/**
		 * 整体完成百分比
		 * @returns {Number} 百分比
		 */
		progressPercent: function () {
			if (!this.items.length) {
				return 0
			}
			return Math.round(this.completedCount / this.items.length * 100)
		},
		/**
		 * 所有动作合计分钟数
		 * @returns {Number} 总分钟
		 */
		totalMinutes: function () {
			var totalSec = 0
			this.items.forEach(function (item) {
				totalSec += (item.targetDurationSec || 0) * (item.targetSets || 0)
			}, 0)
			return Math.round(totalSec / 60)
		},
		/**
		 * 组点点数组，用于渲染组标识
		 * @returns {Array<Object>} 组数据
		 */
		groupDots: function () {
			var total = this.currentAction ? this.currentAction.targetSets : 0
			var arr = []
			for (var i = 1; i <= total; i++) {
				arr.push({
					finished: i < this.currentGroup,
					active: i === this.currentGroup
				})
			}
			return arr
		},
		/**
		 * 是否允许操作当前动作
		 * @returns {Boolean}
		 */
		canOperate: function () {
			if (!this.currentAction) return false
			var status = this.getItemDisplayStatus(this.currentAction)
			return status === 'PENDING' || status === 'PAUSED'
		},

		canControlAction: function () {
			if (!this.currentAction) return false
			var status = this.getItemDisplayStatus(this.currentAction)
			return status === 'PENDING' || status === 'PAUSED'
		},
		/**
		 * 是否展示下一组按钮
		 * @returns {Boolean}
		 */
		showGroupButton: function () {
			if (!this.currentAction || !this.canOperate) {
				return false
			}
			return this.currentAction.targetSets > 0 && this.currentGroup <= this.currentAction.targetSets
		},



		/**
		 * 计时器状态文字
		 * @returns {String}
		 */
		timerStatusText: function () {
			if (!this.currentAction) {
				return '暂无训练动作'
			}
			if (this.currentDisplayStatus === 'PAUSED') {
				return '训练已暂停'
			}
			if (this.currentDisplayStatus === 'COMPLETED') {
				return '本项训练已完成'
			}
			if (this.running) {
				return '正在平缓计时中...'
			}
			return this.mode === 'TIMER' ? '点击开始进行平缓计时' : '计数训练准备中'
		},
		/**
		 * 暂停/开始按钮文字
		 * @returns {String}
		 */
		pauseButtonText: function () {
			if (this.mode === 'REPS') {
				return this.countPaused ? '继续' : '暂停'
			}
			return this.running ? '暂停' : '开始'
		},
		/**
		 * 暂停图标名称
		 * @returns {String}
		 */
		pauseIconName: function () {
			if (this.mode === 'REPS') {
				return this.countPaused ? 'play-right' : 'pause'
			}
			return this.running ? 'pause' : 'play-right'
		},
		/**
		 * 是否存在异常评估指标
		 * @returns {Boolean}
		 */
		hasAbnormal: function () {
			if (this.currentAction && this.currentAction.evaluation && this.currentAction.evaluation.itemStatus) {
				return !!this.currentAction.evaluation.isAbnormal ||
					this.currentAction.evaluation.itemStatus === 'PAUSED' ||
					this.currentAction.status === 'PAUSED'
			}
			return this.currentFormAbnormal().length > 0
		},
		/**
		 * 获取异常原因文本
		 * @returns {String}
		 */
		abnormalReasons: function () {
			if (this.currentAction && this.currentAction.evaluation && this.currentAction.evaluation.itemStatus) {
				var serverReasons = Array.isArray(this.currentAction.evaluation.abnormalReasons) ?
					this.currentAction.evaluation.abnormalReasons : []
				if (!serverReasons.length && this.currentDisplayStatus === 'PAUSED') {
					serverReasons = ['医护团队建议暂停训练']
				}
				return serverReasons.length ? serverReasons.join('、') : '暂无异常指标'
			}
			var reasons = this.currentFormAbnormal()
			return reasons.length ? reasons.join('、') : '暂无异常指标'
		},
		/**
		 * 暂停/异常提示的触发指标文案（疼痛滑块优先展示当前分值与阈值）
		 * @returns {String}
		 */
		painTriggerText: function () {
			var fallback = this.abnormalReasons
			var pain = null
			; (this.evalConfig || []).forEach(function (question) {
				if (!question || question.type !== 'NUMERIC' || question.abnormalThreshold === undefined || question.abnormalThreshold === null) return
				var value = Number(this.form[question.id])
				var threshold = Number(question.abnormalThreshold)
				if (!isNaN(value) && !isNaN(threshold) && value >= threshold) {
					pain = { value: value, threshold: threshold }
				}
			}, this)
			if (pain) return '现在的疼痛程度达到' + pain.value + '分（阈值≥' + pain.threshold + '）'
			return fallback
		},
		/**
		 * 完成标题
		 * @returns {String}
		 */
		completionTitle: function () {
			return this.currentDisplayStatus === 'COMPLETED' ? '本项运动已完成' : '完成本项运动'
		},
		/**
		 * 周完成百分比
		 * @returns {Number}
		 */
		weekPercent: function () {
			if (!this.weeklyStats) return 0
			return Number(this.weeklyStats.completionRate || 0)
		},
		/**
		 * 环形进度背景样式
		 * @returns {String}
		 */
		ringBackground: function () {
			var deg = this.weekPercent * 3.6
			return 'conic-gradient(#1677ff 0deg, #1677ff ' + deg + 'deg, #dce5f4 ' + deg + 'deg, #dce5f4 360deg)'
		}
	},
	beforeDestroy: function () {
		this.clearTimer()
		clearTimeout(this.toastTimer)
	},
	watch: {
		currentVideoUrl: function () {
			this.videoLoadError = false
		}
	},
	created() {
		this.getMeExercisePlanApi()
		this.loadEvalConfig()
	},
	methods: {
		normalizeGuideImageList: function (value) {
			if (!value) return []
			var list = Array.isArray(value) ? value : [value]
			var result = []
			list.forEach(function (entry) {
				if (entry === null || entry === undefined) return
				if (typeof entry === 'string') {
					var trimmed = entry.trim()
					if (trimmed) result.push(trimmed)
					return
				}
				if (typeof entry === 'object') {
					var ref = entry.imageUrl || entry.url || entry.img || entry.image || entry.fileUrl || entry.src || ''
					if (ref) result.push(String(ref).trim())
				}
			})
			return result
		},
		resolveMediaUrl: function (url) {
			return normalizeMediaUrl(url)
		},
		onGuideSwiperChange: function (event) {
			this.guideIndex = event.detail.current
		},
		handleGuideImageError: function (url, event) {
			console.error('康复图片加载失败：', normalizeMediaUrl(url), event && event.detail)
		},
		handleVideoError: function (event) {
			this.videoLoadError = true
			console.error('康复视频加载失败：', this.currentVideoUrl, event && event.detail)
		},
		previewGuideImage: function (index) {
			var urls = this.guideImages.map(this.resolveMediaUrl).filter(Boolean)
			if (!urls.length) return
			uni.previewImage({
				current: urls[index] || urls[0],
				urls: urls
			})
		},
		tomyGroup() {
			const that = this
			// 判断：有没有当前动作、并且当前动作已经完成评估
			const action = this.currentAction
			if (!action || this.getItemDisplayStatus(action) !== 'COMPLETED') {
				this.$refs.uToast.show({
					title: '',
					position: 'top',
					message: '请先完成运动评估',
					type: 'error'
				})
				return
			}
			// 组装运动卡片数据，传给聊天页
			const cardData = {
				name: "运动管理",
				type: "card",
				planId: this.planId,
				surgeryType: this.surgeryType,
				completedCount: this.completedCount,
				totalCount: this.items.length,
				weeklyCompletionRate: this.weeklyStats.completionRate,
				description: `今日运动方案已记录并完成评估，动作心率与体感反应平稳，数据已同步至健康管理团队。`
			}
			const cardKey = 'health_card_' + Date.now()
			getApp().globalData[cardKey] = cardData
			const routeUrl = `/packageBusiness/pages/index/consultation?cardKey=${cardKey}`
			this.$refs.uToast.show({
				title: '',
				position: 'top',
				message: `运动管理数据已加密发送至我的私人医生团队,已生成健康卡片同步至聊天窗口`,
				type: 'success',
				icon: 'checkmark-circle',
				complete() {
					uni.navigateTo({ url: routeUrl })
				}
			})
		},


		showToast(params) {

			const name = "运动管理";

			const that = this;
			if (this.analysis) {
				const data = {

					name: '运动管理',
					type: 'card'
				}

				let routeUrl = "/packageBusiness/pages/index/consultation" + `?data=` + encodeURIComponent(JSON.stringify(data))
				this.$refs.uToast.show({
					title: '',
					position: 'top',
					message: `${name}数据已加密发送至我的私人医生团队,已生成健康卡片同步至聊天窗口`,
					// 如果不传此type参数，默认为default，也可以手动写上 type: 'default'
					type: 'success',
					// 如果不需要图标，请设置为false
					icon: 'checkmark-circle',
					complete() {
						uni.navigateTo({
							url: routeUrl
						})
					},
				})
			} else {
				this.$refs.uToast.show({
					title: '',
					position: 'top',
					message: `请先完成运动评估`,
					type: 'error',
				})
			}

		},
		/**
		 * 格式化秒数为 00:00
		 * @param {number} targetDurationSec 总秒数
		 * @returns {string}
		 */
		formattedTime(targetDurationSec) {
			const seconds = Math.max(0, targetDurationSec)
			const minutes = Math.min(99, Math.floor(seconds / 60))
			const rest = seconds % 60
			const m = minutes < 10 ? '0' + minutes : minutes
			const s = rest < 10 ? '0' + rest : rest
			return m + ':' + s
		},

		/**
		 * 日期格式化
		 * @param {String|Date} input 日期
		 * @param {String} pattern 格式模板 YYYY MM DD HH mm ss
		 * @returns {String} 格式化后的日期字符串
		 */
		formatDate(input, pattern) {
			if (!input) return ''
			let date
			if (input instanceof Date) {
				date = input
			} else {
				// 优先兼容 2026-10-24T07:36:29 这种iso字符串
				date = new Date(input)
				// 解析失败再走替换横杠兜底
				if (isNaN(date.getTime())) {
					date = new Date(String(input).replace(/-/g, '/'))
				}
			}
			if (!this.isValidDate(date)) return ''

			const year = date.getFullYear()
			const month = date.getMonth() + 1
			const day = date.getDate()
			const hours = date.getHours()
			const minutes = date.getMinutes()
			const seconds = date.getSeconds()
			const pad = num => String(num).padStart(2, '0')

			return pattern
				.replace('YYYY', year)
				.replace('MM', pad(month))
				.replace('DD', pad(day))
				.replace('HH', pad(hours))
				.replace('mm', pad(minutes))
				.replace('ss', pad(seconds))
		},
		/**
		 * 判断是否为有效日期对象
		 * @param {Date} date
		 * @returns {Boolean}
		 */
		isValidDate(date) {
			return date instanceof Date && !Number.isNaN(date.getTime())
		},
		/**
		 * 获取我的运动康复方案（动作+本周统计）
		 */
		async getMeExercisePlanApi() {
			this.actionLoading = true
			try {
				this.applyExercisePlan(normalizeExercisePlan(await fetchMeExercisePlanApi()))
			} catch (e) {
				this.applyExercisePlan(this.createMockExercisePlan())
				console.log('运动方案接口异常：', e)
			} finally {
				this.actionLoading = false
			}
		},
		/**
		 * 应用运动康复方案
		 */
		applyExercisePlan: function (plan) {
			plan = normalizeExercisePlan(plan)
			if (!plan || !plan.planId || !plan.items.length) {
				this.hasPlan = false
				this.planId = ''
				this.surgeryType = ''
				this.generateTime = ''
				this.items = []
				this.weeklyStats = createEmptyWeeklyStats()
				this.currentActionId = ''
				this.currentGroup = 1
				this.mode = 'TIMER'
				this.running = false
				this.countPaused = false
				this.remainingSeconds = 0
				this.clearTimer()
				return
			}
			this.hasPlan = true
			this.planId = plan.planId
			this.surgeryType = plan.surgeryType
			this.generateTime = plan.generateTime
			this.items = plan.items
			this.weeklyStats = plan.weeklyStats
			var current = this.findItemById(this.currentActionId) || this.items[0] || null
			if (current) {
				this.selectAction(current)
			} else {
				this.currentActionId = ''
				this.currentGroup = 1
				this.mode = 'TIMER'
				this.running = false
				this.countPaused = false
			}
		},
		findItemById: function (id) {
			for (var i = 0; i < this.items.length; i += 1) {
				if (String(this.items[i].id) === String(id)) return this.items[i]
			}
		},
		getItemEvaluationStatus: function (item) {
			return item && item.evaluation ? item.evaluation.itemStatus : ''
		},
		getItemDisplayStatus: function (item) {
			if (!item) return 'PENDING'
			return this.getItemEvaluationStatus(item) || item.status || 'PENDING'
		},
		applyEvaluationResult: function (result, action) {
			var evaluation = normalizeEvaluationResult(result)
			if (!evaluation.itemStatus || !action) return false
			var target = this.findItemById(action.id) || action
			this.$set(target, 'evaluation', evaluation)
			return true
		},
		mergeExerciseItem: function (result) {
			var item = normalizeExerciseItem(this.extractExerciseItem(result))
			if (!item || item.id === undefined || item.id === null || item.id === '') return null
			for (var i = 0; i < this.items.length; i += 1) {
				if (String(this.items[i].id) === String(item.id)) {
					this.$set(this.items, i, item)
					if (String(this.currentActionId) === String(item.id)) {
						this.mode = item.mode
						this.currentGroup = item.status === 'COMPLETED' ? item.targetSets :
							Math.max(1, Math.min(item.completedSets + 1, item.targetSets || 1))
						this.remainingSeconds = item.mode === 'TIMER' &&
							(item.status === 'PENDING' || this.getItemDisplayStatus(item) === 'PAUSED') ?
							(item.targetDurationSec || 0) : 0
					}
					return item
				}
			}
			return null
		},
		extractExerciseItem: function (result) {
			if (!result) return null
			if (result.id || result.mode || result.targetSets !== undefined) return result
			return result.item || result.data || null
		},
		completeSetRequest: async function (item) {
			return await completeExerciseSetApi({ id: item.id })
		},
		/**
		 * 提前结束当前动作，进入待评估
		 */
		finishItemRequest: async function (item) {
			return await finishExerciseItemApi({ id: item.id })
		},
		/**
		 * 暂停动作（异常暂停，不可自动恢复）
		 */
		pauseItemRequest: async function (item) {
			return await pauseExerciseItemApi({ id: item.id })
		},
		async loadEvalConfig() {
			try {
				uni.showLoading({ title: '加载评估表单...', mask: true })
				const config = await getMeExerciseEvalConfigApi()
				const list = normalizeEvalConfig(config)
				this.evalConfig = list
				this.form = createForm(list)
			} catch (err) {
				console.error('表单配置加载失败', err)
				this.evalConfig = []
				uni.showToast({ title: '表单配置加载失败', icon: 'none' })
			} finally {
				uni.hideLoading()
			}
		},
		/**
		 * 提交训练后评估表单，异常则标记暂停
		 */
		submitEvaluationRequest: async function (item, data) {
			return await submitExerciseEvaluationApi(Object.assign({ id: item.id }, data))
		},
		/**
		 * 折叠/展开工具栏
		 */
		toggleToolbar: function () {
			this.toolbarCollapsed = !this.toolbarCollapsed
		},
		/**
		 * 弹出toast提示
		 * @param {String} text 提示文案
		 * @param {String} [type] 类型 success / warning / danger / info
		 */
		showToast: function (text, type) {
			var self = this
			var icon = 'info-circle'
			if (type === 'success') {
				icon = 'checkmark-circle-fill'
			} else if (type === 'warning' || type === 'danger') {
				icon = 'error-circle-fill'
			}
			this.toast = {
				visible: true,
				text: text,
				type: type || 'info',
				icon: icon
			}
			clearTimeout(this.toastTimer)
			this.toastTimer = setTimeout(function () {
				self.toast.visible = false
			}, 2800)
		},
		/**
		 * 状态转中文文本
		 * @param {String} status 状态标识
		 * @param {Boolean} short 是否简短版本
		 * @returns {String}
		 */
		statusText: function (status, completedSets, targetSets, short) {
			if (status === 'PENDING' && completedSets > 0 && completedSets < targetSets) {
				return '进行中 ' + completedSets + '/' + targetSets + '组'
			}
			const map = {
				COMPLETED: '已完成',
				NEED_EVAL: short === false ? '待填写评估（未完全结项）' : '待评估',
				PENDING: '待开始',
				PAUSED: '已暂停'
			}
			return map[status] || '待完成'
		},
		/**
		 * 状态主题标识
		 * @param {String} status
		 * @returns {String} theme key
		 */
		statusTheme: function (status) {
			const map = {
				COMPLETED: 'done',
				NEED_EVAL: 'evaluate',
				PENDING: 'progress',
				PAUSED: 'paused'
			}
			return map[status] || 'pending'
		},
		/**
		 * 选中指定训练动作
		 * @param {Object} item 动作对象
		 */
		selectAction: function (item) {
			if (!this.hasPlan || !item) return
			var displayStatus = this.getItemDisplayStatus(item)
			this.currentActionId = item.id
			this.mode = item.mode
			if (displayStatus === 'COMPLETED') {
				this.currentGroup = item.targetSets || 1
			} else {
				this.currentGroup = 1
				this.currentGroup = Math.max(1, Math.min(item.completedSets + 1, item.targetSets || 1))
			}
			if (item.mode === 'TIMER') {
				this.remainingSeconds = displayStatus === 'COMPLETED' ? 0 : (item.targetDurationSec || 0)
			} else {
				this.remainingSeconds = 0
			}
			this.running = false
			this.countPaused = false
			this.clearTimer()
			this.form = createForm(this.evalConfig)
			this.warningVisible = false
			this.assessmentExpanded = displayStatus === 'NEED_EVAL' || displayStatus === 'PAUSED'
			this.guideIndex = 0
		},
		/**
		 * 查找第一个匹配状态的动作
		 * @param {Array<String>} statusList 状态数组
		 * @returns {Object|null}
		 */
		findFirst: function (statusList) {
			for (var i = 0; i < this.items.length; i += 1) {
				if (statusList.indexOf(this.getItemDisplayStatus(this.items[i])) !== -1) {
					return this.items[i]
				}
			}
			return null
		},
		/**
		 * 开始当前选中的训练动作
		 */
		startTraining: function () {
			if (!this.hasPlan) {
				this.showToast('今日暂无运动方案，等待健康管理团队后台配置。', 'info')
				return
			}
			if (!this.items.length) {
				this.showToast('暂无可开始的训练动作。', 'warning')
				return
			}
			var target = this.currentAction
			if (!target) {
				target = this.items[0]
				this.selectAction(target)
			}
			var status = this.getItemDisplayStatus(target)
			if (status === 'COMPLETED') {
				this.showToast('该动作已完成，请选择其他训练动作。', 'warning')
				return
			}
			// if (status === 'PAUSED') {
			// 	this.showToast('该动作已暂停，请先联系健康管理团队确认。', 'warning')
			// 	this.openEvaluation()
			// 	return
			// }
			if (status === 'NEED_EVAL') {
				this.showToast('该动作待填写训练后评估。', 'warning')
				this.openEvaluation()
				return
			}
			// if (status !== 'PENDING') {
			// 	this.showToast('当前动作暂不能开始训练。', 'warning')
			// 	return
			// }
			this.currentActionId = target.id
			if (target.mode === 'TIMER') {
				this.remainingSeconds = target.targetDurationSec || 0
				this.startTimer()
			} else {
				this.countPaused = false
			}
			this.showToast('训练已开始，请按动作说明平缓完成。', 'info')
			this.scrollToElement('#mediaCard', 300)
		},
		/**
		 * 切换训练模式 TIMER / REPS
		 * @param {String} nextMode
		 */
		switchMode: function (nextMode) {
			if (!this.currentAction) return
			this.showToast('训练模式由后台动作配置决定，当前动作为' + (this.currentAction.mode === 'TIMER' ? '计时模式' : '次数模式') + '。', 'info')
		},
		/**
		 * 启动倒计时定时器
		 */
		startTimer: function () {
			var self = this
			if (this.mode !== 'TIMER' || this.remainingSeconds <= 0) {
				this.running = false
				return
			}
			this.clearTimer()
			this.running = true
			this.timer = setInterval(function () {
				self.remainingSeconds = Math.max(0, self.remainingSeconds - 1)
				if (self.remainingSeconds <= 0) {
					self.pauseTimer()
					if (self.currentAction) self.completeGroup(true)
				}
			}, 1000)
		},
		/**
		 * 暂停定时器
		 */
		pauseTimer: function () {
			this.running = false
			this.clearTimer()
		},
		/**
		 * 清除定时器
		 */
		clearTimer: function () {
			if (this.timer) {
				clearInterval(this.timer)
				this.timer = null
			}
		},
		/**
		 * 切换暂停/继续
		 */
		togglePause: function () {
			if (!this.canControlAction) {
				this.showToast('当前状态不可调整训练计时。', 'warning')
				return
			}
			if (this.mode === 'TIMER') {
				if (this.running) {
					this.pauseTimer()
					this.showToast('训练计时已暂停。', 'info')
				} else {
					if (this.remainingSeconds <= 0 && this.currentAction) {
						this.remainingSeconds = this.currentAction.targetDurationSec || 0
					}
					this.startTimer()
					this.showToast('训练计时继续。', 'info')
				}
			} else {
				this.countPaused = !this.countPaused
				this.showToast(this.countPaused ? '计数训练已暂停。' : '计数训练继续。', 'info')
			}
		},
		/**
		 * 重置当前训练组
		 */
		resetTraining: function () {
			if (!this.canOperate) {
				this.showToast('当前状态不可重置。', 'warning')
				return
			}
			var duration = this.currentAction.mode === 'TIMER' ? (this.currentAction.targetDurationSec || 0) : 0
			this.remainingSeconds = duration
			this.currentGroup = Math.max(1, Math.min(this.currentAction.completedSets + 1, this.currentAction.targetSets || 1))
			this.countPaused = false
			this.pauseTimer()
			this.showToast('本组训练记录已重置。', 'info')
		},
		/**
		 * 完成当前一组
		 */
		completeGroup: async function (autoFromTimer) {
			if (this.actionLoading) return
			if (!this.canOperate) {
				this.showToast('请先恢复训练后再完成本组。', 'warning')
				return
			}
			if (this.mode === 'REPS' && this.countPaused) {
				this.showToast('训练已暂停，请点击继续后再完成本组。', 'warning')
				return
			}
			var action = this.currentAction
			var finishedGroup = this.currentGroup
			this.actionLoading = true
			try {
				var result = await this.completeSetRequest(action)
				var updated = this.mergeExerciseItem(result)
				if (!updated) {
					this.showToast('完成单组返回数据异常，请稍后重试。', 'warning')
					return
				}
				action = updated
				if (action.completedSets < action.targetSets) {
					this.currentGroup = Math.min(action.completedSets + 1, action.targetSets)
					if (this.mode === 'TIMER') {
						this.remainingSeconds = action.targetDurationSec || 0
						if (autoFromTimer) {
							this.startTimer()
						}
					}
					this.showToast('第 ' + finishedGroup + ' 组已完成，请继续下一组。', 'success')
				} else {
					this.markPendingEvaluation(action)
				}
			} catch (e) {
				console.log('完成单组失败：', e)
			} finally {
				this.actionLoading = false
			}
		},

		/**
		 * 标记当前动作待评估，展开评估表单
		 */
		markPendingEvaluation: function (item) {
			item = item || this.currentAction
			if (!item) return
			this.pauseTimer()
			this.currentActionId = item.id
			item.status = 'NEED_EVAL'
			this.currentGroup = item.targetSets
			this.remainingSeconds = 0
			this.mode = item.mode
			this.assessmentExpanded = true
			this.showToast('本项运动已完成训练，请填写训练后评估。', 'info')
			this.scrollToAssessment(260)
		},
		/**
		 * 直接完成当前动作
		 */
		completeCurrentAction: async function () {
			if (this.actionLoading) return
			if (!this.canControlAction) {
				this.showToast('当前动作无需再次完成。', 'warning')
				return
			}
			var action = this.currentAction
			this.actionLoading = true
			try {
				var result = await this.finishItemRequest(action)
				var updated = this.mergeExerciseItem(result)
				if (!updated) {
					this.showToast('结束动作返回数据异常，请稍后重试。', 'warning')
					return
				}
				action = updated
				this.markPendingEvaluation(action)
			} catch (e) {
				console.log('结束动作失败：', e)
			} finally {
				this.actionLoading = false
			}
		},
		/**
		 * 身体不适，主动停止训练
		 */
		stopBecauseUnwell: async function () {
			if (this.actionLoading) return
			if (!this.currentAction) return
			var action = this.currentAction
			var previousStatus = action.status
			var previousCompletedSets = action.completedSets
			var previousCompletedAt = action.completedAt
			this.pauseTimer()
			this.countPaused = true
			this.actionLoading = true
			action.status = 'PAUSED'
			try {
				var result = await this.pauseItemRequest(action)
				var updated = this.mergeExerciseItem(result)
				if (!updated) {
					this.showToast('暂停动作返回数据异常，请稍后重试。', 'warning')
					action.status = previousStatus
					action.completedSets = previousCompletedSets
					action.completedAt = previousCompletedAt
					this.countPaused = false
					return
				}
				action = updated
			} catch (e) {
				action.status = previousStatus
				action.completedSets = previousCompletedSets
				action.completedAt = previousCompletedAt
				this.countPaused = false
				console.log('暂停动作失败：', e)
				return
			} finally {
				this.actionLoading = false
			}
			this.prefillFirstAbnormal()
			//this.warningVisible = true
			this.assessmentExpanded = true
			this.showToast('已记录身体不适，训练已暂停。', 'warning')
		},
		/**
		 * 打开评估面板并滚动到评估区域
		 */
		openEvaluation: function () {
			this.assessmentExpanded = true
			this.scrollToAssessment(300)
		},
		/**
		 * 滚动到指定卡片（按节点真实文档位置定位）
		 * @param {String} selector 节点选择器
		 * @param {Number} duration 滚动时长(ms)
		 */
		scrollToElement: function (selector, duration, retryCount) {
			var self = this
			var retries = retryCount || 0
			this.$nextTick(function () {
				setTimeout(function () {
					var query = uni.createSelectorQuery().in(self)
					query.select(selector).boundingClientRect()
					query.selectViewport().scrollOffset()
					query.exec(function (res) {
						var rect = res && res[0]
						var viewport = res && res[1]
						if (!rect) {
							if (retries < 4) {
								setTimeout(function () {
									self.scrollToElement(selector, duration, retries + 1)
								}, 80)
							}
							return
						}
						var currentTop = viewport && viewport.scrollTop ? viewport.scrollTop : 0
						uni.pageScrollTo({
							scrollTop: Math.max(0, currentTop + rect.top),
							duration: duration || 300
						})
					})
				}, 60)
			})
		},
		scrollToAssessment: function (duration) {
			this.scrollToElement('#assessmentCard', duration)
		},
		/**
		 * 疼痛滑块input事件
		 * @param {Object} event
		 */
		onSliderChanging: function (event, question) {
			this.$set(this.form, question.id, event.detail.value)
		},
		onSliderChange: function (event, question) {
			this.$set(this.form, question.id, event.detail.value)
			this.syncWarningVisible()
		},
		/**
		 * 单选选项赋值
		 */
		chooseOption: function (question, option) {
			this.$set(this.form, question.id, option.value)
			this.syncWarningVisible()
			if (this.hasAbnormal) {
				this.assessmentExpanded = true
			}
		},
		// 多选切换
toggleMultiOption: function (question, option) {
  const arr = this.form[question.id] || []
  const idx = arr.indexOf(option.value)
  if (idx > -1) {
    arr.splice(idx, 1)
  } else {
    arr.push(option.value)
  }
  // 统一用 $set 触发响应式
  this.$set(this.form, question.id, arr)
  this.syncWarningVisible()
  if (this.hasAbnormal) {
    this.assessmentExpanded = true
  }
},
chooseYesNo: function (question, val) {
  this.$set(this.form, question.id, val)
  console.log('yesno ->', question.id, val, this.form[question.id])
  this.syncWarningVisible()
  if (this.hasAbnormal) {
    this.assessmentExpanded = true
  }
},
		/**
		 * 校验评估表单
		 * @returns {Boolean}
		 */
		currentFormAbnormal: function () {
			var reasons = []
				; (this.evalConfig || []).forEach(function (question) {
					if (!question || !question.id) return
					if (question.type === 'NUMERIC') {
						if (question.abnormalThreshold !== undefined && Number(this.form[question.id]) >= Number(question.abnormalThreshold)) {
							reasons.push(question.title)
						}
					} else if (question.type === 'SINGLE') {
						var selected = this.form[question.id]
							; (question.options || []).forEach(function (option) {
								if (option.triggerAbnormal === true && option.value === selected) reasons.push(question.title)
							})
					}
				}, this)
			return reasons
		},
		prefillFirstAbnormal: function () {
			var hit = (this.evalConfig || []).find(function (question) {
				return question.type === 'SINGLE' && Array.isArray(question.options) && question.options.some(function (o) { return o.triggerAbnormal === true })
			})
			if (!hit) return
			var target = hit.options.find(function (o) { return o.triggerAbnormal === true })
			if (target) this.$set(this.form, hit.id, target.value)
		},
		syncWarningVisible: function () {
			if (this.currentFormAbnormal().length) {
			//this.warningVisible = true

			}
		},
		validateForm: function () {
			for (var i = 0; i < this.evalConfig.length; i += 1) {
				var question = this.evalConfig[i]
				if (!question.required) continue
				var value = this.form[question.id]
				if (value === '' || value === null || value === undefined) {
					this.showToast('请填写：' + question.title, 'warning')
					return false
				}
				if (Array.isArray(value) && value.length === 0) {
					this.showToast('请填写：' + question.title, 'warning')
					return false
				}
			}
			return true
		},
		/**
		 * 暂存评估草稿
		 */
		saveDraft: function () {
			this.warningVisible = false
			this.showToast('已暂存，您可以稍后返回今日方案继续填写', 'info')
			uni.pageScrollTo({
				scrollTop: 0,
				duration: 260
			})
		},
		/**
		 * 保存评估结果
		 */
		saveEvaluation: async function () {
			if (this.actionLoading) return
			if (!this.currentAction) {
				this.showToast('暂无可保存评估的训练动作。', 'warning')
				return
			}
			if (!this.validateForm()) return
			var action = this.currentAction
			this.actionLoading = true
			try {
				var result = await this.submitEvaluationRequest(action, this.buildEvaluationPayload())
				var serverApplied = this.applyEvaluationResult(result, action)
				if (!serverApplied) {
					this.showToast('评估结果返回数据异常，请稍后重试。', 'warning')
					return
				}
				action = this.findItemById(action.id) || action
				var evaluation = action.evaluation
				var abnormal = !!evaluation.isAbnormal || evaluation.itemStatus === 'PAUSED'
				if (evaluation.itemStatus === 'NEED_EVAL' && !abnormal) {
					this.pauseTimer()
					this.remainingSeconds = 0
					this.assessmentExpanded = true
					this.showToast('请继续完善训练后评估后再提交。', 'warning')
					return
				}
				this.pauseTimer()
				if (abnormal) {
					this.remainingSeconds = 0
					//this.warningVisible = true
					this.assessmentExpanded = true
					this.showToast('评估存在异常指标，建议暂停训练并联系医护。', 'warning')
					return
				}
				this.remainingSeconds = 0
				this.warningVisible = false
				this.assessmentExpanded = false
				if (evaluation.itemStatus === 'COMPLETED') {
					this.refreshWeeklyStatsLocally()
				}
				var pending = this.findFirst(['PENDING', 'NEED_EVAL'])
				if (pending) {
					this.selectAction(pending)
				} else {
					var first = this.items[0]
					if (first) this.selectAction(first)
				}
				if (this.completedCount !== this.items.length) {
					this.showToast('训练后评估已归档保存！数据已加密同步至健康管理团队', 'success')
				} else {
					this.showToast('今日运动已全部完成，训练记录已归档。', 'success')
				}
			} catch (e) {
				console.log('保存训练评估失败：', e)
			} finally {
				this.actionLoading = false
			}
		},
		buildEvaluationPayload: function () {
			var form = this.form
			var answers = {}
			; (this.evalConfig || []).forEach(function (question) {
				if (!question || !question.id) return
				var value = form[question.id]
				if (question.type === 'NUMERIC') {
					answers[question.id] = (value === '' || value === null || value === undefined) ? null : Number(value)
					} else if (question.type === 'MULTIPLE') {
					answers[question.id] = Array.isArray(value) ? value.slice() : []
					} else if (question.type === 'YESNO') {
					if (value === true || value === false) answers[question.id] = value
				} else {
					if (value !== '' && value !== null && value !== undefined) answers[question.id] = value
				}
			})
			var notes = form.note ? String(form.note).trim() : ''
			return {
				answers: answers,
				notes: notes
			}
		},
		refreshWeeklyStatsLocally: function () {
			var stats = this.weeklyStats || createEmptyWeeklyStats()
			var today = null
			stats.dailyRecords.forEach(function (day) {
				if (day.isToday) today = day
			})
			if (today && !today.completed) {
				if (this.completedCount === this.items.length) {
					today.completed = true
					stats.completedDays += 1
				}
			}
			stats.completionRate = stats.totalDays ? Math.round(stats.completedDays / stats.totalDays * 100) : 0
		},
		/**
		 * 获取当前 ISO 时间
		 * @returns {String}
		 */
		nowIsoTime: function () {
			var date = new Date()
			var pad = function (num) { return String(num).padStart(2, '0') }
			return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
				'T' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds())
		},
		/**
		 * 拨打健康团队电话
		 */
		contactTeam: function () {
			var phone = '4008209988'
			uni.makePhoneCall({
				phoneNumber: phone,
				fail: function () {
					uni.showModal({
						title: '联系健康管理团队',
						content: '电话：400-820-9988，也可以在会话中直接咨询。',
						showCancel: false,
						confirmText: '我知道了'
					})
				}
			})
		},
		/**
		 * 播放康复演示视频
		 */
		playVideo: function () {
			this.showToast('视频播放为演示状态，正式环境接入健康管理团队上传素材。', 'info')
		},
		/**
		 * 打开临床康复指引弹窗
		 */
		openClinicalGuide: function () {
			uni.showModal({
				title: '临床康复指引',
				content: '请按健康管理团队配置的剂量、角度和节奏训练，出现疼痛加重、明显肿胀或头晕心慌时立即停止。',
				showCancel: false,
				confirmText: '我知道了'
			})
		},
		/**
		 * 同步给医护个案师
		 */
		syncAdvisor: function () {
			this.showToast('已为您连接责任医护与个案管理师，运动记录已加密同步。', 'success')
		},
		/**
		 * 切换底部tab
		 * @param {Object} tab
		 */
		changeTab: function (tab) {
			this.activeTab = tab.key
			if (tab.key !== 'health') {
				this.showToast('当前为康复运动原型，底部导航仅作状态展示。', 'info')
			}
		},
		/**
		 * 切换分类tab
		 * @param {Object} tab
		 */
		changeCategory: function (tab) {
			if (tab.key !== 'sport') {
				this.showToast('当前演示页面为运动管理，' + tab.name + '模块由对应页面承载。', 'info')
			}
		},
		/**
		 * 本地预览 mock 数据，字段与接口保持一致
		 */
		createMockExercisePlan: function () {
			return normalizeExercisePlan({
				planId: '2113897402377822209',
				surgeryType: '胃恶性肿瘤术后',
				generateTime: '2026-10-24T15:36:30',
				items: [{
					id: '2113897402398793729',
					createTime: '2026-10-24T15:36:30',
					updateTime: '2026-10-24T15:36:30',
					deleted: 0,
					planId: '2113897402377822209',
					orderNo: 1,
					name: '室内步行',
					dosage: '5分钟 × 2组',
					mode: 'TIMER',
					targetSets: 2,
					targetReps: null,
					targetDurationSec: 300,
					completedSets: 0,
					status: 'PENDING',
					completedAt: null,
					description: '匀速慢走，微微出汗即可，如感疲劳立即停止',
					videoUrl: null,
					steps: []
				}, {
					id: '2113897402415570945',
					createTime: '2026-10-24T15:36:30',
					updateTime: '2026-10-24T15:36:30',
					deleted: 0,
					planId: '2113897402377822209',
					orderNo: 2,
					name: '腹式呼吸',
					dosage: '60秒 × 2组',
					mode: 'TIMER',
					targetSets: 2,
					targetReps: null,
					targetDurationSec: 60,
					completedSets: 0,
					status: 'PENDING',
					completedAt: null,
					description: '鼻吸气鼓腹、口呼气收腹，节奏放慢',
					videoUrl: null,
					steps: []
				}, {
					id: '2113897402423959554',
					createTime: '2026-10-24T15:36:30',
					updateTime: '2026-10-24T15:36:30',
					deleted: 0,
					planId: '2113897402377822209',
					orderNo: 3,
					name: '仰卧抬腿',
					dosage: '10次 × 2组',
					mode: 'REPS',
					targetSets: 2,
					targetReps: 10,
					targetDurationSec: null,
					completedSets: 0,
					status: 'PENDING',
					completedAt: null,
					description: '双腿缓慢抬起至 30° 后缓慢放下，腰部贴地',
					videoUrl: null,
					steps: []
				}, {
					id: '2113897402444931074',
					createTime: '2026-10-24T15:36:30',
					updateTime: '2026-10-24T15:36:30',
					deleted: 0,
					planId: '2113897402377822209',
					orderNo: 4,
					name: '全身拉伸',
					dosage: '5分钟 × 1组',
					mode: 'TIMER',
					targetSets: 1,
					targetReps: null,
					targetDurationSec: 300,
					completedSets: 0,
					status: 'PENDING',
					completedAt: null,
					description: '颈肩背腿依次缓慢拉伸，每个部位 20-30 秒',
					videoUrl: null,
					steps: []
				}],
				weeklyStats: {
					completionRate: 0,
					completedDays: 0,
					totalDays: 2,
					trendText: '与上周持平',
					dailyRecords: [{
						dayName: '周一',
						dateStr: '10-26',
						completed: false,
						isToday: false
					}, {
						dayName: '周二',
						dateStr: '10-27',
						completed: false,
						isToday: true
					}, {
						dayName: '周三',
						dateStr: '10-28',
						completed: false,
						isToday: false
					}, {
						dayName: '周四',
						dateStr: '10-29',
						completed: false,
						isToday: false
					}, {
						dayName: '周五',
						dateStr: '10-30',
						completed: false,
						isToday: false
					}, {
						dayName: '周六',
						dateStr: '10-31',
						completed: false,
						isToday: false
					}, {
						dayName: '周日',
						dateStr: '11-01',
						completed: false,
						isToday: false
					}]
				}
			})
		},
		/**
		 * 切换场景（调试预览用）
		 * @param {String} key 场景key
		 */
		applyScenario: function (key) {
			var plan
			this.activeScenario = key
			this.clearTimer()
			this.warningVisible = false
			this.assessmentExpanded = false
			this.form = createForm(this.evalConfig)
			this.mediaTab = 'video'

			if (key === 'noPlan') {
				this.hasPlan = false
				this.planId = ''
				this.surgeryType = ''
				this.generateTime = ''
				this.items = []
				this.weeklyStats = createEmptyWeeklyStats()
				this.currentActionId = ''
				this.currentGroup = 1
				this.remainingSeconds = 0
				this.running = false
				this.countPaused = false
				this.assessmentExpanded = false
				this.showToast('当前状态：今日暂无运动方案。', 'info')
				return
			}

			this.hasPlan = true
			plan = JSON.parse(JSON.stringify(this.createMockExercisePlan()))

			if (key === 'default') {
				this.applyExercisePlan(plan)
				this.showToast('已切换到默认流程。', 'info')
			}

			if (key === 'allDone') {
				plan.items.forEach(function (item, index) {
					item.status = 'COMPLETED'
					item.completedSets = item.targetSets
					item.completedAt = item.updateTime
				})
				plan.weeklyStats.completionRate = 100
				plan.weeklyStats.completedDays = plan.weeklyStats.totalDays
				plan.weeklyStats.trendText = '较上周 +1 次'
				plan.weeklyStats.dailyRecords.forEach(function (day, index) {
					day.completed = index < plan.weeklyStats.totalDays
				})
				this.applyExercisePlan(plan)
				this.assessmentExpanded = false
				this.showToast('今日方案已全部完成，评估已归档。', 'success')
			}

			if (key === 'pendingEvaluation') {
				var evalItem = plan.items[1]
				evalItem.status = 'NEED_EVAL'
				evalItem.completedSets = evalItem.targetSets
				this.applyExercisePlan(plan)
				this.selectAction(evalItem)
				this.assessmentExpanded = true
				this.showToast('训练已完成，训练后评估尚未填写。', 'info')
			}

			if (key === 'abnormal') {
				var pausedItem = plan.items[1]
				pausedItem.status = 'PAUSED'
				pausedItem.completedAt = null
				this.applyExercisePlan(plan)
				this.selectAction(pausedItem)
				this.form = createForm(this.evalConfig)
				this.prefillFirstAbnormal()
				//this.warningVisible = true
				this.assessmentExpanded = true
				this.showToast('评估异常，训练已暂停，请联系健康管理团队。', 'warning')
			}
		}
	}
}
</script>

<style scoped lang="scss">
.video-block {
	margin: 30rpx 0;
}

.video-title {
	font-size: 30rpx;
	font-weight: bold;
	margin-bottom: 20rpx;
}

.video-player {
	width: 100%;
	height: 420rpx;
	border-radius: 16rpx;
}

/* web-view 默认会占满宽度，设置高度 */
web-view {
	height: 420rpx;
	border-radius: 16rpx;
}

.video-tip {
	margin-top: 16rpx;
	font-size: 26rpx;
	color: #666;
	line-height: 1.6;
}

.rehab-page {
	/* min-height: 100vh;
  background: #f4f7fb; */
	color: #1f2d3d;
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", Arial, sans-serif;
	box-sizing: border-box;
}

.rehab-page view,
.rehab-page text,
.rehab-page image,
.rehab-page scroll-view,
.rehab-page slider,
.rehab-page textarea {
	box-sizing: border-box;
}

.debug-tool {
	padding: 20rpx;
	border-radius: 10px;
	background: linear-gradient(135deg, #101a31 0%, #14294d 100%);
	box-shadow: 0 10rpx 28rpx rgba(20, 34, 64, 0.22);
}

.debug-tool.collapsed {
	width: 260rpx;
	padding-bottom: 14rpx;
}

.tool-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 38rpx;
}

.tool-title {
	display: flex;
	align-items: center;
}

.tool-shield {
	width: 26rpx;
	height: 26rpx;
	margin-right: 8rpx;
	border-radius: 50%;
	background: #1677ff;
	display: flex;
	align-items: center;
	justify-content: center;
}

.tool-title-text {
	color: #ffffff;
	font-size: 21rpx;
	font-weight: 700;
}

.tool-action {
	display: flex;
	align-items: center;
	color: #aebedb;
	font-size: 18rpx;
}

.tool-action text {
	margin-right: 4rpx;
}

.tool-scroll {
	width: 100%;
	margin-top: 14rpx;
	white-space: nowrap;
}

.tool-chips {
	display: flex;
	align-items: center;
	min-width: max-content;
}

.tool-chip {
	flex: 0 0 auto;
	margin-right: 12rpx;
	padding: 10rpx 18rpx;
	border: 1rpx solid rgba(156, 176, 216, 0.28);
	border-radius: 22rpx;
	color: #cad7ee;
	background: rgba(255, 255, 255, 0.06);
	font-size: 19rpx;
	line-height: 1;
}

.tool-chip.active {
	color: #ffffff;
	border-color: #1677ff;
	background: #1677ff;
	font-weight: 700;
}

.category-tabs {
	position: fixed;
	top: 98rpx;
	left: 0;
	right: 0;
	z-index: 90;
	height: 78rpx;
	background: #f4f7fb;
	white-space: nowrap;
}

.category-tabs.collapsed {
	top: 64rpx;
}

.category-track {
	display: inline-flex;
	align-items: center;
	height: 78rpx;
	padding: 0 24rpx;
}

.category-tab {
	flex: 0 0 auto;
	margin-right: 16rpx;
	padding: 12rpx 24rpx;
	border-radius: 28rpx;
	background: #ffffff;
	color: #66748b;
	font-size: 22rpx;
	font-weight: 700;
	border: 1rpx solid #e3e9f2;
}

.category-tab.active {
	color: #ffffff;
	background: #1677ff;
	border-color: #1677ff;
	box-shadow: 0 8rpx 18rpx rgba(22, 119, 255, 0.22);
}

.top-toast {
	position: fixed;
	top: 190rpx;
	left: 50%;
	z-index: 120;
	width: 670rpx;
	min-height: 72rpx;
	padding: 16rpx 20rpx;
	transform: translateX(-50%);
	border: 1rpx solid rgba(22, 119, 255, 0.18);
	border-radius: 16rpx;
	background: #eef5ff;
	box-shadow: 0 10rpx 30rpx rgba(22, 119, 255, 0.18);
	display: flex;
	align-items: center;
}

.top-toast.success {
	background: #eafaf1;
	border-color: rgba(22, 163, 95, 0.22);
	box-shadow: 0 10rpx 30rpx rgba(22, 163, 95, 0.16);
}

.top-toast.warning,
.top-toast.danger {
	background: #fff8e8;
	border-color: rgba(231, 143, 0, 0.28);
	box-shadow: 0 10rpx 30rpx rgba(231, 143, 0, 0.16);
}

.toast-icon {
	width: 32rpx;
	height: 32rpx;
	margin-right: 12rpx;
	border-radius: 50%;
	background: #1677ff;
	display: flex;
	align-items: center;
	justify-content: center;
	flex: 0 0 auto;
}

.top-toast.success .toast-icon {
	background: #16a35f;
}

.top-toast.warning .toast-icon,
.top-toast.danger .toast-icon {
	background: #f08a00;
}

.toast-text {
	color: #27466e;
	font-size: 22rpx;
	line-height: 1.45;
	font-weight: 600;
}

.page-body {
	/* padding: 198rpx 24rpx 150rpx; */
}

.page-body.tool-mini {
	padding-top: 160rpx;
}

.section-heading {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 4rpx 4rpx 16rpx;
}

.heading-left {
	display: flex;
	align-items: center;
}

.heading-bar {
	width: 8rpx;
	height: 28rpx;
	margin-right: 12rpx;
	border-radius: 8rpx;
	background: #1677ff;
}

.heading-title {
	color: #1f2d3d;
	font-size: 28rpx;
	font-weight: 800;
}

.date-pill {
	padding: 9rpx 16rpx;
	border-radius: 22rpx;
	color: #1677ff;
	background: #edf3ff;
	font-size: 20rpx;
	font-weight: 700;
}

.card {
	margin-bottom: 20rpx;
	padding: 28rpx 24rpx;
	border-radius: 24rpx;
	background: #ffffff;
	box-shadow: 0 8rpx 28rpx rgba(33, 51, 83, 0.06);
	border: 1rpx solid rgba(226, 232, 242, 0.88);
}

.card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.card-head.align-start {
	align-items: flex-start;
}

.card-title {
	color: #182338;
	font-size: 30rpx;
	font-weight: 800;
	line-height: 1.35;
}

.card-subtitle {
	display: block;
	margin-top: 8rpx;
	color: #8b97aa;
	font-size: 21rpx;
	line-height: 1.4;
}

.small-tabs {
	display: flex;
	align-items: center;
	padding: 4rpx;
	border-radius: 22rpx;
	background: #f1f4f9;
}

.small-tabs view {
	min-width: 78rpx;
	padding: 10rpx 18rpx;
	border-radius: 18rpx;
	color: #7c889c;
	font-size: 20rpx;
	font-weight: 700;
	text-align: center;
}

.small-tabs view.active {
	color: #ffffff;
	background: #1677ff;
	box-shadow: 0 6rpx 14rpx rgba(22, 119, 255, 0.22);
}

.primary-btn {
	min-height: 76rpx;
	border-radius: 18rpx;
	background: linear-gradient(135deg, #1677ff 0%, #0e6bd6 100%);
	color: #ffffff;
	font-size: 26rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 10rpx 22rpx rgba(22, 119, 255, 0.22);
}

.primary-btn.disabled {
	background: #b8c8e7;
	box-shadow: none;
	color: rgba(255, 255, 255, 0.88);
}

.primary-btn text {
	margin-left: 8rpx;
}

.plan-top {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
}

.plan-title-row {
	display: flex;
	align-items: center;
}

.today-badge {
	margin-left: 12rpx;
	padding: 6rpx 14rpx;
	border-radius: 18rpx;
	background: #e9f1ff;
	color: #1677ff;
	font-size: 18rpx;
	font-weight: 700;
}

.summary-pill {
	padding: 10rpx 16rpx;
	border-radius: 24rpx;
	color: #8b97aa;
	background: #f5f7fb;
	font-size: 20rpx;
	font-weight: 700;
	white-space: nowrap;
}

.progress-box {
	margin-top: 24rpx;
	padding: 18rpx 20rpx;
	border-radius: 18rpx;
	background: #f8fafd;
}

.progress-label {
	display: flex;
	align-items: center;
	color: #657187;
	font-size: 22rpx;
	font-weight: 600;
}

.progress-dot {
	width: 12rpx;
	height: 12rpx;
	margin-right: 10rpx;
	border-radius: 50%;
	background: #1677ff;
}

.progress-track {
	height: 12rpx;
	margin-top: 14rpx;
	border-radius: 10rpx;
	background: #dfe4ee;
	overflow: hidden;
}

.progress-inner {
	height: 100%;
	border-radius: 10rpx;
	background: linear-gradient(90deg, #1677ff, #4d93ff);
	transition: width 0.25s ease;
}

.exercise-list {
	margin-top: 18rpx;
}

.exercise-item {
	min-height: 98rpx;
	margin-bottom: 14rpx;
	padding: 18rpx;
	border: 2rpx solid transparent;
	border-radius: 20rpx;
	background: #f8fafd;
	display: flex;
	align-items: center;
}

.exercise-item.active {
	border-color: #1677ff;
	background: #eef5ff;
	box-shadow: inset 5rpx 0 0 #1677ff;
}

.exercise-item.completed {
	background: #f7faff;
}

.item-index {
	width: 52rpx;
	height: 52rpx;
	margin-right: 16rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 21rpx;
	font-weight: 800;
	flex: 0 0 auto;
}

.item-index.pending {
	color: #8b97aa;
	background: #e5e9f1;
}

.item-index.done {
	color: #1677ff;
	background: #dfe9ff;
}

.item-index.evaluate,
.item-index.progress {
	color: #ffffff;
	background: #1677ff;
}

.item-index.paused {
	color: #d77b00;
	background: #fff0d5;
}

.item-info {
	flex: 1;
	min-width: 0;
}

.item-name {
	display: block;
	color: #202b3f;
	font-size: 25rpx;
	font-weight: 800;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.item-dose {
	display: block;
	margin-top: 6rpx;
	color: #8b97aa;
	font-size: 20rpx;
}

.item-right {
	display: flex;
	align-items: center;
	margin-left: 10rpx;
}

.status-tag {
	margin-right: 8rpx;
	padding: 7rpx 12rpx;
	border-radius: 16rpx;
	font-size: 18rpx;
	font-weight: 800;
	white-space: nowrap;
}

.status-tag.large {
	padding: 9rpx 16rpx;
	font-size: 20rpx;
}

.status-tag.pending {
	color: #9aa5b8;
	background: #f0f2f6;
}

.status-tag.done {
	color: #1677ff;
	background: #e8f0ff;
}

.status-tag.evaluate {
	color: #c98100;
	background: #fff5d7;
}

.status-tag.progress {
	color: #1677ff;
	background: #e8f0ff;
}

.status-tag.paused {
	color: #d05a00;
	background: #fff0dc;
}

.start-btn {
	margin-top: 20rpx;
}

.empty-plan {
	padding: 40rpx 20rpx 20rpx;
	text-align: center;
}

.empty-icon {
	width: 100rpx;
	height: 100rpx;
	margin: 0 auto 20rpx;
	border-radius: 50%;
	background: #edf3ff;
	display: flex;
	align-items: center;
	justify-content: center;
}

.empty-title {
	display: block;
	color: #202b3f;
	font-size: 28rpx;
	font-weight: 800;
}

.empty-desc {
	display: block;
	margin: 14rpx 24rpx 26rpx;
	color: #8b97aa;
	font-size: 22rpx;
	line-height: 1.55;
}

.empty-btn {
	width: 100%;
}

.media-card .card-head,
.record-card .card-head {
	margin-bottom: 22rpx;
}

.video-wrap {
	position: relative;
	height: 320rpx;
	border-radius: 18rpx;
	overflow: hidden;
	background: linear-gradient(135deg, #dff0ff 0%, #8fc4f7 100%);
}

.cover-walk {
	background: linear-gradient(135deg, #e3f3ff 0%, #6db5f2 58%, #2d86d5 100%);
}

.cover-breath {
	background: linear-gradient(135deg, #e8f7ff 0%, #9ed8f0 55%, #4aa6d7 100%);
}

.cover-rehab {
	background: linear-gradient(135deg, #e9f2ff 0%, #9cc4f8 55%, #3e83d8 100%);
}

.video-cover-bg {
	position: absolute;
	left: -90rpx;
	bottom: -120rpx;
	width: 520rpx;
	height: 360rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.22);
}

.cover-grid {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 76rpx;
	background:
		linear-gradient(rgba(255, 255, 255, 0.18) 2rpx, transparent 2rpx),
		linear-gradient(90deg, rgba(255, 255, 255, 0.16) 2rpx, transparent 2rpx);
	background-size: 42rpx 26rpx;
	opacity: 0.72;
}

.cover-orbit {
	position: absolute;
	border: 2rpx solid rgba(255, 255, 255, 0.36);
	border-radius: 50%;
}

.orbit-one {
	right: -70rpx;
	top: -44rpx;
	width: 210rpx;
	height: 210rpx;
}

.orbit-two {
	left: 32rpx;
	bottom: 48rpx;
	width: 126rpx;
	height: 126rpx;
}

.cover-icon {
	position: absolute;
	left: 38rpx;
	bottom: 64rpx;
	width: 112rpx;
	height: 112rpx;
	border-radius: 32rpx;
	background: rgba(255, 255, 255, 0.22);
	border: 2rpx solid rgba(255, 255, 255, 0.34);
	display: flex;
	align-items: center;
	justify-content: center;
	backdrop-filter: blur(8rpx);
}

.cover-pulse {
	position: absolute;
	right: 34rpx;
	bottom: 56rpx;
	display: flex;
	align-items: flex-end;
	height: 72rpx;
}

.pulse-bar {
	width: 10rpx;
	margin-left: 10rpx;
	border-radius: 10rpx;
	background: rgba(255, 255, 255, 0.72);
}

.bar-one {
	height: 34rpx;
}

.bar-two {
	height: 58rpx;
}

.bar-three {
	height: 44rpx;
}

.video-image {
	width: 100%;
	height: 100%;
}

.video-label {
	position: absolute;
	left: 18rpx;
	top: 18rpx;
	padding: 8rpx 14rpx;
	border-radius: 12rpx;
	background: rgba(0, 0, 0, 0.42);
	color: #ffffff;
	font-size: 19rpx;
}

.play-circle {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 88rpx;
	height: 88rpx;
	transform: translate(-50%, -50%);
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.96);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.22);
}

.zoom-icon {
	position: absolute;
	right: 18rpx;
	bottom: 18rpx;
	width: 42rpx;
	height: 42rpx;
	border-radius: 10rpx;
	background: rgba(0, 0, 0, 0.36);
	display: flex;
	align-items: center;
	justify-content: center;
}

.video-empty {
	display: flex;
	align-items: center;
	justify-content: center;
	color: #a8b2c3;
	font-size: 22rpx;
}

.diagram-panel {
	border-radius: 18rpx;
	background: #f6f9ff;
	overflow: hidden;
}

.diagram-swiper {
	width: 100%;
	height: 360rpx;
}

.diagram-slide {
	position: relative;
	width: 100%;
	height: 100%;
	padding: 12rpx;
	box-sizing: border-box;
}

.diagram-image {
	width: 100%;
	height: 100%;
	border-radius: 14rpx;
	background: #eef3fc;
}

.diagram-badge {
	position: absolute;
	right: 24rpx;
	bottom: 24rpx;
	padding: 4rpx 16rpx;
	border-radius: 999rpx;
	background: rgba(0, 0, 0, 0.45);
	color: #ffffff;
	font-size: 20rpx;
	line-height: 1.6;
}

.diagram-empty {
	height: 320rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	color: #a8b2c3;
	font-size: 22rpx;
}

.diagram-empty text {
	margin-top: 14rpx;
}

.media-name-row {
	margin-top: 22rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.media-name {
	color: #202b3f;
	font-size: 27rpx;
	font-weight: 800;
}

.link-text {
	display: flex;
	align-items: center;
	color: #1677ff;
	font-size: 20rpx;
	font-weight: 700;
}

.media-desc {
	display: block;
	margin-top: 12rpx;
	color: #6d788c;
	font-size: 22rpx;
	line-height: 1.55;
}

.media-footer {
	margin-top: 22rpx;
	padding-top: 18rpx;
	border-top: 1rpx solid #eef1f6;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.config-text {
	color: #a2acbc;
	font-size: 19rpx;
}

.guide-btn {
	padding: 8rpx 14rpx;
	border-radius: 14rpx;
	background: #f4f6fa;
	color: #8b97aa;
	font-size: 18rpx;
}

.current-row,
.status-row {
	min-height: 70rpx;
	padding: 0 22rpx;
	border-radius: 16rpx;
	background: #f8fafd;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.current-label {
	color: #8994a7;
	font-size: 22rpx;
}

.current-name,
.row-value {
	color: #202b3f;
	font-size: 23rpx;
	font-weight: 800;
	text-align: right;
}

.record-content {
	padding-top: 26rpx;
}

.group-progress {
	display: block;
	text-align: center;
	color: #707c91;
	font-size: 22rpx;
	font-weight: 700;
}

.group-dots {
	display: flex;
	align-items: center;
	justify-content: center;
	margin: 16rpx 0 8rpx;
}

.group-dot {
	width: 54rpx;
	height: 14rpx;
	margin: 0 8rpx;
	border-radius: 10rpx;
	background: #dce2ee;
}

.group-dot.finished,
.group-dot.active {
	background: #1677ff;
}

.big-number-box {
	padding: 18rpx 0 24rpx;
	text-align: center;
}

.big-number {
	color: #17233b;
	font-size: 86rpx;
	line-height: 1;
	font-weight: 300;
}

.time-number {
	font-size: 76rpx;
	letter-spacing: 2rpx;
}

.big-unit {
	color: #8d98aa;
	font-size: 30rpx;
	margin-left: 6rpx;
}

.number-tip {
	display: block;
	margin-top: 14rpx;
	color: #9aa5b7;
	font-size: 21rpx;
}

.record-main {
	width: 100%;
}

.control-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 18rpx;
}

.control-row.three .light-btn {
	flex: 1;
	margin-right: 14rpx;
}

.control-row.three .small-primary {
	flex: 1.25;
}

.light-btn {
	min-height: 70rpx;
	padding: 0 24rpx;
	border-radius: 18rpx;
	background: #fff8e8;
	color: #c97800;
	border: 1rpx solid #f3d99a;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 23rpx;
	font-weight: 800;
}

.control-row .light-btn+.light-btn {
	background: #ffffff;
	color: #61708a;
	border-color: #dfe4ee;
}

.light-btn.disabled {
	opacity: 0.55;
}

.light-btn text {
	margin-left: 8rpx;
}

.small-primary {
	min-height: 70rpx;
	border-radius: 18rpx;
	background: #1677ff;
	color: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	font-weight: 800;
}

.small-primary.disabled {
	background: #a9bfe8;
}

.finish-btn {
	width: 100%;
	margin-top: 18rpx;
}

.danger-tip {
	margin-top: 22rpx;
	text-align: center;
	color: #ef3d52;
	font-size: 23rpx;
	font-weight: 800;
	text-decoration: underline;
}

.record-empty {
	min-height: 150rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #9aa7ba;
	font-size: 22rpx;
}

.record-empty text {
	margin-left: 10rpx;
}

.progress-pill,
.week-pill {
	padding: 9rpx 16rpx;
	border-radius: 20rpx;
	color: #738098;
	background: #f5f7fb;
	font-size: 20rpx;
	font-weight: 700;
}

.status-rows {
	margin-top: 20rpx;
	border-radius: 18rpx;
	overflow: hidden;
}

.status-row {
	min-height: 76rpx;
	border-bottom: 1rpx solid #edf0f5;
	background: #ffffff;
}

.status-row:last-child {
	border-bottom: none;
}

.archive-strip {
	margin-top: 20rpx;
	padding: 18rpx;
	border-radius: 18rpx;
	background: #edf4ff;
	color: #1677ff;
	display: flex;
	align-items: center;
	font-size: 21rpx;
	font-weight: 700;
}

.archive-strip text {
	margin-left: 10rpx;
}

.warning-box,
.inline-warning {
	margin-top: 20rpx;
	padding: 20rpx;
	border: 1rpx solid #f4d08a;
	border-radius: 18rpx;
	background: #fff9e8;
}

.warning-title {
	display: flex;
	align-items: flex-start;
	color: #a95f00;
	font-size: 22rpx;
	font-weight: 800;
	line-height: 1.45;
}

.warning-title text {
	margin-left: 8rpx;
}

.warning-desc {
	display: block;
	margin-top: 10rpx;
	color: #8f7448;
	font-size: 20rpx;
	line-height: 1.55;
}

.orange-btn {
	min-height: 68rpx;
	margin-top: 16rpx;
	border-radius: 18rpx;
	background: linear-gradient(135deg, #f28a00 0%, #df6f00 100%);
	color: #ffffff;
	font-size: 23rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 20rpx rgba(226, 123, 0, 0.22);
}

.orange-btn text {
	margin-left: 8rpx;
}

.assessment-entry {
	width: 100%;
	margin-top: 20rpx;
}

.finish-empty {
	min-height: 90rpx;
}

.assessment-title-row {
	display: flex;
	align-items: center;
}

.backend-badge {
	margin-left: 10rpx;
	padding: 5rpx 12rpx;
	border-radius: 14rpx;
	background: #e9f1ff;
	color: #1677ff;
	font-size: 17rpx;
	font-weight: 700;
}

.collapse-btn {
	display: flex;
	align-items: center;
	color: #61708a;
	font-size: 21rpx;
}

.collapse-btn text {
	margin-right: 4rpx;
}

.engine-tip {
	margin-top: 20rpx;
	padding: 16rpx 18rpx;
	border-radius: 16rpx;
	background: #f7faff;
	display: flex;
	align-items: flex-start;
}

.engine-tip text {
	margin-left: 10rpx;
	color: #68758c;
	font-size: 19rpx;
	line-height: 1.5;
}

.form-block {
	margin-top: 20rpx;
	padding: 22rpx 20rpx;
	border-radius: 20rpx;
	background: #f8fafd;
}

.form-title {
	display: flex;
	align-items: center;
}

.form-no {
	color: #1f2d3d;
	font-size: 24rpx;
	font-weight: 800;
	margin-right: 6rpx;
}

.form-label {
	color: #202b3f;
	font-size: 24rpx;
	font-weight: 800;
}

.required {
	margin-left: 10rpx;
	color: #ef3d52;
	font-size: 18rpx;
	font-weight: 800;
}

.custom-badge {
	margin-left: 10rpx;
	padding: 5rpx 10rpx;
	border-radius: 12rpx;
	color: #1677ff;
	background: #e9f1ff;
	font-size: 17rpx;
}

.form-desc {
	display: block;
	margin: 10rpx 0 18rpx;
	color: #9aa5b7;
	font-size: 20rpx;
	line-height: 1.45;
}

.scale-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	color: #8a95a8;
	font-size: 21rpx;
}

.score-bubble {
	min-width: 84rpx;
	padding: 8rpx 16rpx;
	border-radius: 24rpx;
	background: #ffffff;
	color: #1677ff;
	border: 2rpx solid #9fc0ff;
	text-align: center;
	font-size: 23rpx;
	font-weight: 900;
}

.danger-text {
	color: #ef5968;
}

.pain-slider {
	margin: 8rpx 8rpx 0;
}

.threshold-row {
	text-align: right;
	color: #9aa5b7;
	font-size: 19rpx;
}

.option-row {
	display: flex;
	justify-content: space-between;
}

.option-btn {
	flex: 1;
	min-height: 64rpx;
	margin: 0 8rpx;
	border: 1rpx solid #dfe4ee;
	border-radius: 18rpx;
	background: #ffffff;
	color: #59667c;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	font-weight: 700;
}

.option-btn:first-child {
	margin-left: 0;
}

.option-btn:last-child {
	margin-right: 0;
}

.option-btn.active {
	border: 2rpx solid #8db2ff;
	background: #eef5ff;
	color: #1677ff;
	font-weight: 900;
}

.textarea-block {
	margin-top: 20rpx;
}

.textarea-label {
	display: block;
	color: #202b3f;
	font-size: 23rpx;
	font-weight: 800;
	margin-bottom: 12rpx;
}

.note-input {
	width: 100%;
	height: 130rpx;
	padding: 18rpx;
	border-radius: 18rpx;
	background: #f8fafd;
	color: #202b3f;
	font-size: 22rpx;
	line-height: 1.5;
}

.note-placeholder {
	color: #aab4c4;
}

.inline-warning {
	margin-bottom: 20rpx;
}

.assessment-actions {
	display: flex;
	align-items: center;
	margin-top: 20rpx;
}

.ghost-btn {
	flex: 1;
	min-height: 76rpx;
	margin-right: 18rpx;
	border-radius: 18rpx;
	border: 1rpx solid #dfe4ee;
	background: #ffffff;
	color: #48556c;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 22rpx;
	font-weight: 800;
}

.save-btn {
	flex: 1.15;
}

.week-card {
	padding-bottom: 24rpx;
}

.week-summary {
	margin-top: 22rpx;
	padding: 22rpx 18rpx;
	border-radius: 20rpx;
	background: #f8fafd;
	display: flex;
	align-items: center;
}

.ring {
	width: 132rpx;
	height: 132rpx;
	border-radius: 50%;
	padding: 12rpx;
	flex: 0 0 auto;
}

.ring-inner {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	background: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
}

.ring-percent {
	color: #1677ff;
	font-size: 28rpx;
	font-weight: 900;
}

.week-text {
	flex: 1;
	min-width: 0;
	padding: 0 18rpx;
}

.week-count {
	display: block;
	color: #202b3f;
	font-size: 25rpx;
	font-weight: 800;
}

.week-compare {
	display: block;
	margin-top: 10rpx;
	color: #16a35f;
	font-size: 21rpx;
	font-weight: 700;
}

.trend-line {
	width: 112rpx;
	height: 72rpx;
	position: relative;
	flex: 0 0 auto;
}

.trend-dot {
	position: absolute;
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background: #9db8f5;
}

.trend-dot.dot-a {
	left: 8rpx;
	top: 48rpx;
}

.trend-dot.dot-b {
	left: 48rpx;
	top: 30rpx;
}

.trend-dot.dot-c {
	right: 8rpx;
	top: 12rpx;
	background: #1677ff;
}

.week-calendar {
	margin-top: 22rpx;
	display: flex;
	justify-content: space-between;
}

.day-col {
	width: 13.2%;
	text-align: center;
}

.day-name {
	display: block;
	color: #8b97aa;
	font-size: 19rpx;
}

.day-dot {
	width: 42rpx;
	height: 42rpx;
	margin: 10rpx auto 8rpx;
	border-radius: 50%;
	background: #e8edf6;
	display: flex;
	align-items: center;
	justify-content: center;
}

.day-dot.done {
	background: #1677ff;
}

.day-dot.rest {
	background: #f1f4f9;
	border: 1rpx dashed #c8d1df;
}

.day-col.today .day-name {
	color: #1677ff;
	font-weight: 900;
}

.day-col.today .day-dot {
	box-shadow: 0 0 0 6rpx rgba(22, 119, 255, 0.12);
}

.day-date {
	color: #a2acbc;
	font-size: 17rpx;
}

.week-footer {
	margin-top: 20rpx;
	padding-top: 18rpx;
	border-top: 1rpx solid #eef1f6;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.week-footer text {
	flex: 1;
	color: #9aa5b7;
	font-size: 19rpx;
	line-height: 1.45;
	padding-right: 14rpx;
}

.week-footer .link-text {
	flex: 0 0 auto;
}

.sync-btn {
	min-height: 82rpx;
	margin: 4rpx 0 18rpx;
	border-radius: 20rpx;
	border: 2rpx solid #1677ff;
	background: #edf4ff;
	color: #1677ff;
	font-size: 25rpx;
	font-weight: 900;
	display: flex;
	align-items: center;
	justify-content: center;
}

.send-symbol {
	margin-right: 10rpx;
	font-size: 25rpx;
}

.disclaimer {
	display: block;
	padding: 0 14rpx 120rpx;
	color: #a2acbc;
	font-size: 18rpx;
	line-height: 1.6;
	text-align: center;
}

.modal-mask {
	position: fixed;
	left: 0;
	right: 0;
	top: 0;
	bottom: 0;
	z-index: 130;
	background: rgba(15, 23, 42, 0.52);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 48rpx;
}

.warning-modal {
	width: 100%;
	padding: 34rpx 28rpx 28rpx;
	border-radius: 26rpx;
	background: #ffffff;
	text-align: center;
}

.modal-icon {
	width: 92rpx;
	height: 92rpx;
	margin: 0 auto 18rpx;
	border-radius: 50%;
	background: #fff4dc;
	display: flex;
	align-items: center;
	justify-content: center;
}

.modal-title {
	display: block;
	color: #202b3f;
	font-size: 30rpx;
	font-weight: 900;
}

.modal-desc {
	display: block;
	margin-top: 14rpx;
	color: #69758b;
	font-size: 23rpx;
	line-height: 1.6;
}

.modal-meta {
	display: block;
	margin-top: 12rpx;
	color: #b16800;
	font-size: 20rpx;
	line-height: 1.5;
}

.modal-actions {
	display: flex;
	margin-top: 26rpx;
}

.modal-button {
	flex: 1;
	min-height: 74rpx;
	margin-top: 0;
	margin-right: 0;
}

.modal-actions .ghost-btn {
	margin-right: 16rpx;
}

.bottom-tabbar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 110;
	height: 112rpx;
	padding-bottom: constant(safe-area-inset-bottom);
	padding-bottom: env(safe-area-inset-bottom);
	background: rgba(255, 255, 255, 0.98);
	border-top: 1rpx solid #e6ebf3;
	display: flex;
	box-shadow: 0 -8rpx 24rpx rgba(31, 45, 61, 0.06);
}

.tab-item {
	flex: 1;
	height: 112rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	color: #9aa5b7;
	font-size: 19rpx;
}

.tab-item text:last-child {
	margin-top: 5rpx;
}

.tab-item text.active {
	color: #1677ff;
	font-weight: 800;
}

.tab-badge-wrap {
	position: relative;
	width: 42rpx;
	height: 30rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.tab-badge {
	position: absolute;
	right: -18rpx;
	top: -10rpx;
	min-width: 24rpx;
	height: 24rpx;
	padding: 0 6rpx;
	border-radius: 12rpx;
	background: #ef4444;
	color: #ffffff;
	font-size: 16rpx;
	line-height: 24rpx;
	text-align: center;
}

.button-wrapper-blue {
	flex: 1;
	background-color: #155DFC;
	border-radius: 10px;
	padding: 10px;
	color: white;

	display: flex;
	text-align: center;
	justify-content: center;
}

.button-wrapper-blue .u-icon {
	margin-right: 10rpx;
	position: relative;
	top: 2px;
}

.group-progress {
	font-size: 28rpx;
	color: #333;
	display: block;
	text-align: center;
	margin-bottom: 20rpx;
}

.group-dots {
	display: flex;
	justify-content: center;
	gap: 20rpx;
	margin-bottom: 32rpx;
}

.group-dot {
	width: 80rpx;
	height: 16rpx;
	border-radius: 8rpx;
	background-color: #e6edf7;


}

.group-dot.finished {
	background-color: #2b78f5;
}

.group-dot.active {
	background-color: #b4d4ff;
}
.form-title{
	margin-bottom: 20rpx;
}
</style>
