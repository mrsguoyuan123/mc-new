<template>
	<view>
		<u-popup :show="true" mode="right" :round="0" :zIndex="10080" :safeAreaInsetBottom="false"
			:closeOnClickOverlay="false" :mask-click="false">
			<view class="full-chat-popup">
				<view class="full-chat-header" :style="navigationHeaderStyle">
					<view class="full-header-back" @click="close">
						<u-icon name="arrow-left" color="#1f2937" size="22"></u-icon>
					</view>
					<view class="full-header-main">
						<view class="full-title-row">
							<text class="full-chat-title">{{ chatTitle }} · {{ groupDisplayName }}</text>
							<view class="full-group-chip" :class="isReadonly ? 'readonly' : 'normal'">
								<text>{{ groupStatusText }}</text>
							</view>
						</view>
						<view class="full-chat-subtitle">{{ chatSubtitle }}</view>
					</view>
					<view class="full-header-actions">
						<view class="full-archive-btn" @click="openArchivePopup">
							<u-icon name="file-text" color="#2563ff" size="15"></u-icon>
							<text>档案</text>
						</view>
						<view class="full-member-btn" @click="openMemberPopup">
							<u-icon name="account-fill" color="#4b5563" size="18"></u-icon>
							<text>群成员</text>
						</view>
					</view>
				</view>

				<view class="full-role-row">
					<text class="full-role-label">群角色：</text>
					<scroll-view scroll-x class="full-role-scroll" :show-scrollbar="false" enhanced>
						<view class="full-role-list">
							<view v-for="item in roleChips" :key="item.key" class="full-role-chip" :class="item.key">
								<u-icon :name="item.icon" :color="item.color" size="14"></u-icon>
								<text>{{ item.label }}</text>
							</view>
						</view>
					</scroll-view>
					<view class="full-member-link" @click="openMemberPopup">
						<text>查看全员</text>
					</view>
				</view>
				<view v-if="isReadonly" class="readonly-notice">
					<view class="readonly-notice-left">
						<u-icon name="info-circle-fill" color="#d97706" size="17"></u-icon>
						<text class="readonly-notice-text">当前为医生历史沟通记录查阅模式（只读）。您未加入该群，无发言及改动群配置权限。</text>
					</view>
					<text class="readonly-audit-text">已开启会话审计留痕</text>
				</view>
				<scroll-view scroll-y class="full-message-scroll" :scroll-into-view="chatScrollIntoView"
					:scroll-with-animation="true">
					<view v-if="chatMessagesLoading" class="full-chat-state">
						<u-loading-icon mode="circle" color="#2563ff" size="26"></u-loading-icon>
						<text class="full-state-text">历史消息加载中...</text>
					</view>
					<view v-else-if="!chatMessages.length" class="full-chat-state">
						<u-icon name="chat" color="#b7c0d4" size="42"></u-icon>
						<text class="full-state-text">{{ chatError || '暂无聊天消息，欢迎发起沟通' }}</text>
					</view>
					<view v-for="(msg, index) in chatMessages" :id="'chatMsg' + index" :key="msg.id"
						class="full-msg-row" :class="[msg.type, { 'is-mention': msg.mentionMe }]">
						<view v-if="msg.type === 'other'" class="full-msg-avatar other">
						<image v-if="msg.avatar" :src="msg.avatar" mode="aspectFill" class="full-avatar-img"
							@error="handleChatAvatarError(msg)">
							</image>
							<u-icon v-else name="account-fill" color="#2563ff" size="24"></u-icon>
						</view>
						<view class="full-msg-content">
							<view class="full-sender-row" :class="msg.type">
								<text class="full-sender-name">{{ msg.name }}</text>
								<text v-if="msg.roleText" class="full-sender-role">{{ msg.roleText }}</text>
								<text v-if="msg.mentionMe" class="full-mention-badge">@提醒</text>
								<text class="full-sender-time">{{ msg.time }}</text>
							</view>
							<view class="full-bubble" :class="{ fail: msg.failed, 'mention-bubble': msg.mentionMe, 'image-bubble': msg.msgType === 'image' }">
								<view class="bubble-content-wrap">
									<view v-if="msg.mentionMe" class="mention-tip">@ 医生被@提醒，请优先查看</view>
									<view v-if="msg.msgType === 'image'" class="chat-image-wrap">
										<image v-if="msg.imageUrl && !msg.imageError" :src="msg.imageUrl"
											class="chat-message-image" mode="aspectFill"
											@click="previewChatImage(msg)" @error="handleChatImageError(msg)"></image>
										<view v-else class="chat-image-empty">
											<u-icon name="photo" color="#98a2b3" size="30"></u-icon>
											<text>图片暂不可用</text>
										</view>
									</view>
									<view v-else class="content-row">
										<text>{{ msg.content }}</text>

									</view>
									<view v-if="msg.isEdited" class="edited-row">
										<view>
											<text class="edited-mark">已编辑</text>
											<text class="edited-mark">{{ formatDateTime(msg.editedAt) }}</text>

										</view>

										<text class="view-origin-btn" @click="openEditRecordPopup(msg)">查看原内容</text>
									</view>
								</view>
								<!-- <text>{{ msg.content }}<text v-if="msg.isEdited" class="edited-mark">（已编辑）</text></text> -->
							</view>
							<view v-if="msg.type === 'mine'" class="full-mine-meta">
								<text v-if="msg.sending">发送中</text>
								<text v-else-if="msg.failed">发送失败</text>
								<view v-if="canEditChatMessage(msg)" class="edit-message-btn"
									@click="openEditMessage(msg)">
									<u-icon name="edit-pen" color="#2563ff" size="14"></u-icon>
									<text>编辑</text>
								</view>
							</view>
						</view>
						<view v-if="msg.type === 'mine'" class="full-msg-avatar mine">
							<image v-if="msg.avatar" :src="msg.avatar" mode="aspectFill" class="full-avatar-img"
								@error="handleChatAvatarError(msg)">
							</image>
							<u-icon v-else name="account-fill" color="#ffffff" size="26"></u-icon>
						</view>
					</view>
				</scroll-view>

				<view v-if="showInput && canWrite" class="full-chat-footer">
					<view class="footer-inner">
						<view v-if="normalizedRole === 'CS'" class="chat-template-btn" @click="showTemplate">
							<!-- <u-icon name="bookmark" color="#229c62" size="22"></u-icon> -->

							<text class="custom-icon custom-icon-book-open"
								style="font-size:30rpx;color:#229c62;"></text>
							<text class="btn-text">模板</text>
						</view>
						<input v-model="chatInput" class="full-chat-input" :placeholder="inputPlaceholder"
							confirm-type="send" cursor-spacing="18" :adjust-position="true" :hold-keyboard="true"
							:disabled="!canWrite || chatSending || !activeConversationId" @confirm="sendChatMessage" />
						<view class="send-btn"
							:class="{ disabled: !canWrite || chatSending || !activeConversationId || !chatInput.trim() }"
							@click="sendChatMessage">
							<text class="custom-icon custom-icon-navigation" style="font-size:40rpx;color:#fff;"></text>
						</view>
					</view>
					<view v-if="normalizedRole === 'CS'" class="mention-bar">
						<!-- <view class="mention-entry" @click="openMentionPicker">
							<text class="mention-at-symbol">@</text>
							<text class="mention-entry-text">@ 提醒医生</text>
						</view> -->
						<scroll-view scroll-x class="mention-selected-scroll" :show-scrollbar="false" enhanced
							v-if="selectedMentionDoctorIds.length">
							<view class="mention-selected-list">
								<view v-for="doctorId in selectedMentionDoctorIds" :key="doctorId"
									class="mention-selected-chip">
									<text>@{{ getMentionDoctorName(doctorId) }}</text>
									<u-icon name="close" color="#f53f3f" size="12"
										@click="removeMentionDoctor(doctorId)"></u-icon>
								</view>
							</view>
						</scroll-view>
					</view>
				</view>
			</view>
			<view class="template-panel" v-show="showTemplatePanel">
				<view class="panel-header">
					<text class="title">客服回复模板</text>
					<view class="header-right">
						<button size="mini" class="save-btn" @click="handleSaveAsTemplate">保存当前为模板</button>
						<text class="close-icon" @click="showTemplatePanel = false">×</text>
					</view>
				</view>
				<scroll-view class="template-scroll" scroll-y>
					<view class="template-item" v-for="(item, idx) in templateList" :key="idx"
						@click="onSelectTemplate(item)">
						{{ item.content }}
					</view>
				</scroll-view>
			</view>
		</u-popup>

		<u-popup :show="mentionPickerVisible" mode="bottom" :round="24" :zIndex="10130" @close="closeMentionPicker">
			<view class="mention-picker">
				<view class="mention-picker-header">
					<text class="mention-picker-title">选择需要 @ 提醒的医生</text>
					<u-icon name="close" color="#8a94a8" size="20" @click="closeMentionPicker"></u-icon>
				</view>
				<scroll-view scroll-y class="mention-picker-body">
					<view v-if="mentionLoading" class="mention-picker-state">
						<u-loading-icon mode="circle" color="#2563ff" size="24"></u-loading-icon>
						<text>医生名单加载中...</text>
					</view>
					<view v-else-if="!mentionDoctors.length" class="mention-picker-state">
						<text>该群暂无可 @ 的医生</text>
					</view>
					<view v-else>
						<view v-for="doctor in mentionDoctors" :key="doctor.id" class="mention-doctor-card"
							:class="{ selected: isDoctorSelected(doctor.id) }" @click="toggleMentionDoctor(doctor)">
							<view class="mention-doctor-avatar">
								<u-icon name="account-fill" color="#2563ff" size="22"></u-icon>
							</view>
							<view class="mention-doctor-info">
								<text class="mention-doctor-name">{{ doctor.name }}</text>
								<text v-if="doctor.dept" class="mention-doctor-dept">{{ doctor.dept }}</text>
							</view>
							<u-icon :name="isDoctorSelected(doctor.id) ? 'checkmark-circle-fill' : 'checkmark-circle'"
								:color="isDoctorSelected(doctor.id) ? '#f53f3f' : '#c4c9d4'" size="22"></u-icon>
						</view>
					</view>
				</scroll-view>
				<view class="mention-picker-footer">
					<u-button class="mention-picker-btn" plain text="取消" @click="closeMentionPicker"></u-button>
					<u-button class="mention-picker-btn" type="primary"
						:text="selectedMentionDoctorIds.length ? `确定（已选 ${selectedMentionDoctorIds.length}）` : '确定'"
						@click="closeMentionPicker"></u-button>
				</view>
			</view>
		</u-popup>

		<u-popup :show="editMessagePopupVisible" mode="center" :round="24" :zIndex="10120" :closeOnClickOverlay="false"
			:mask-click="false">
			<view class="edit-chat-popup">
				<view class="edit-chat-title">编辑群聊消息</view>
				<view class="edit-original-box">
					<text class="edit-original-label">原消息内容</text>
					<text class="edit-original-text">{{ editForm.originalText }}</text>
				</view>
				<textarea v-model="editForm.newText" class="edit-chat-textarea" maxlength="2000" auto-height
					placeholder="请输入修改后的内容" cursor-spacing="20" :adjust-position="true" />
				<view class="edit-tip">保存后将在群内标记“已编辑”，并记录修改人与时间留痕</view>
				<view class="edit-actions">
					<u-button class="edit-action-btn" plain text="取消" @click="closeEditMessage"></u-button>
					<u-button class="edit-action-btn" type="primary" text="保存修改" :loading="editSaving"
						@click="submitEditMessage"></u-button>
				</view>
			</view>
		</u-popup>

		<u-popup :show="archivePopupVisible" mode="right" :round="0" :zIndex="10100" :closeOnClickOverlay="false"
			:mask-click="false">
			<view class="archive-popup">
				<view class="side-popup-header" :style="navigationHeaderStyle">
					<view class="side-title-wrap">
						<view class="side-title-icon blue">
							<u-icon name="file-text" color="#2563ff" size="21"></u-icon>
						</view>
						<text class="side-popup-title">患者基本信息（临床权威一致）</text>
					</view>
					<view class="side-close" @click="closeArchivePopup">
						<u-icon name="close" color="#667085" size="23"></u-icon>
					</view>
				</view>
				<scroll-view scroll-y class="side-body-scroll">
					<view v-if="profileLoading" class="full-chat-state">
						<u-loading-icon mode="circle" color="#2563ff" size="26"></u-loading-icon>
						<text class="full-state-text">患者档案加载中...</text>
					</view>
					<view v-else-if="!patientProfile" class="full-chat-state">
						<u-icon name="file-text" color="#b7c0d4" size="42"></u-icon>
						<text class="full-state-text">暂无患者档案</text>
					</view>
					<template v-else>
						<view class="archive-hero-card">
							<view class="archive-hero-avatar">
								<image v-if="patientProfile.avatar" :src="patientProfile.avatar" mode="aspectFill"
									class="full-avatar-img"></image>
								<u-icon v-else name="account-fill" color="#2563ff" size="38"></u-icon>
							</view>
							<view class="archive-hero-info">
								<view class="archive-name-row">
									<text class="archive-name">{{ patientProfile.name }}</text>
									<text class="archive-gender-age">{{ patientProfile.genderAgeText }}</text>
								</view>
								<view class="archive-sub-row">
									<text>住院号：{{ patientProfile.inpatientNo }}</text>
									<u-tag text="数据来源一致" type="success" size="mini" plain></u-tag>
								</view>
							</view>
						</view>
						<view class="archive-card">
							<view class="archive-card-title">患者身份档案</view>
							<view class="archive-grid">
								<view class="archive-field"><text class="archive-label">患者姓名</text><text
										class="archive-value">{{ patientProfile.name }}</text></view>
								<view class="archive-field"><text class="archive-label">性别</text><text
										class="archive-value">{{ patientProfile.genderText || '待补充' }}</text></view>
								<view class="archive-field"><text class="archive-label">年龄/出生日期</text><text
										class="archive-value">{{ patientProfile.ageBirthText }}</text></view>
								<view class="archive-field"><text class="archive-label">联系方式</text><text
										class="archive-value">{{ patientProfile.phone }}</text></view>
								<view class="archive-field"><text class="archive-label">住院号</text><text
										class="archive-value strong">{{ patientProfile.inpatientNo }}</text></view>
								<view class="archive-field"><text class="archive-label">就诊医院</text><text
										class="archive-value">{{ patientProfile.hospital }}</text></view>
							</view>
						</view>
						<view class="archive-card">
							<view class="archive-card-title">诊断与手术明细</view>
							<view class="diagnosis-row">
								<text class="archive-label">主要诊断</text>
								<text class="archive-value">{{ patientProfile.diagnosis || '暂无诊断信息' }}</text>
							</view>
							<view class="diagnosis-row">
								<text class="archive-label">手术类型</text>
								<text class="archive-value">{{ patientProfile.surgeryType || '暂无手术信息' }}</text>
							</view>
							<view class="diagnosis-row">
								<text class="archive-label">手术时间</text>
								<text class="archive-value">{{ patientProfile.surgeryTime || '待补充' }}</text>
							</view>
							<view class="diagnosis-row">
								<text class="archive-label">主刀/主管医生</text>
								<text class="archive-value">{{ doctorInfoText || '待补充' }}</text>
							</view>

							<!-- <view v-if="patientProfile.hasMedicalRecord === false" class="archive-empty-note">
								<u-icon name="info-circle" color="#98a2b3" size="14"></u-icon>
								<text>暂无病历内容，以上为患者基本档案信息</text>
							</view> -->
						</view>
						<view class="archive-card">
							<view class="">
								<text class="archive-label">既往病史</text>
								<text class="archive-value">{{ pastMedicalHistoryText || '待补充' }}</text>
							</view>
							<view class="diagnosis-row">
								<text class="archive-label">既往手术史</text>
								<text class="archive-value">{{ pastSurgeryHistoryText || '待补充' }}</text>
							</view>
						</view>
					</template>
				</scroll-view>
				<view class="archive-footer">
					<u-button type="primary" shape="circle" text="返回健康管理群" @click="closeArchivePopup"></u-button>
				</view>
			</view>
		</u-popup>
		<view v-if="editRecordPopupVisible" class="self-mask" @click="closeEditRecordPopup"></view>
		<u-popup :show="memberPopupVisible" mode="right" :round="0" :zIndex="10100" :closeOnClickOverlay="false"
			:mask-click="false">
			<view class="member-popup">
				<view class="side-popup-header" :style="navigationHeaderStyle">
					<view class="side-title-wrap">
						<view class="side-title-icon blue"><u-icon name="account-fill" color="#2563ff"
								size="21"></u-icon>
						</view>
						<text class="side-popup-title">群成员列表 ({{ conversationMembers.length }}人)</text>
					</view>
					<view class="side-close" @click="closeMemberPopup">
						<u-icon name="close" color="#667085" size="23"></u-icon>
					</view>
				</view>
				<view class="member-desc">由客服、医生助理、客户、陪诊师与康复随访 AI 组成的多学科随诊群</view>
				<scroll-view scroll-y class="side-body-scroll member-body">
					<view v-if="membersLoading" class="full-chat-state">
						<u-loading-icon mode="circle" color="#2563ff" size="26"></u-loading-icon>
						<text class="full-state-text">群成员加载中...</text>
					</view>
					<view v-else-if="!conversationMembers.length" class="full-chat-state">
						<u-icon name="account" color="#b7c0d4" size="42"></u-icon>
						<text class="full-state-text">暂无群成员信息</text>
					</view>
					<view v-else>
						<view v-for="(member, index) in conversationMembers" :key="member.id" class="member-list-card">
							<view class="member-list-avatar">
								<image v-if="member.avatar" :src="member.avatar" mode="aspectFill"
									class="full-avatar-img">
								</image>
								<u-icon v-else name="account-fill" color="#2563ff" size="28"></u-icon>
							</view>
							<view class="member-list-info">
								<view class="member-list-title-row">
									<text class="member-list-name">{{ member.roleText }}</text>
									<!-- <text v-if="member.roleText" class="member-list-role">{{ member. }}</text> -->
								</view>
								<text class="member-list-remark">{{ member.remark || '暂无角色备注' }}</text>
							</view>
						</view>
					</view>
				</scroll-view>
			</view>
		</u-popup>
		<u-popup :show="editRecordPopupVisible" mode="center" :mask="true" :mask-close-able="true" :round="24"
			:zIndex="10130" mask-style="background:rgba(0,0,0,0.55)" @close="closeEditRecordPopup">
			<view class="edit-record-popup">
				<view class="record-header">
					<u-icon name="clock" color="#2563ff" size="22"></u-icon>
					<text class="record-title">消息变更记录与留痕</text>
				</view>
				<view class="record-item origin-item">
					<text class="record-label">原始发送内容：</text>
					<view class="record-text grey">{{ editRecordForm.originContent }}</view>
				</view>
				<view class="record-item current-item">
					<text class="record-label">当前修改后内容：</text>
					<view class="record-text blue">{{ editRecordForm.newContent }}</view>
				</view>
				<view class="record-info">
					<view class="record-row">
						<text class="record-label">编辑人：</text>
						<text class="record-value">{{ editRecordForm.editorName }}</text>
					</view>
					<view class="record-row">
						<text class="record-label">修改时间：</text>
						<text class="record-value">{{ editRecordForm.editTime }}</text>
					</view>
					<view class="record-row">
						<text class="record-label">留痕合规状态：</text>
						<text class="green">已同步临床会话审计日志</text>
					</view>
				</view>
				<view class="record-actions">
					<u-button type="primary" text="知道了" @click="closeEditRecordPopup"></u-button>
				</view>
			</view>
		</u-popup>

	</view>
</template>

<script>
import {
	getConversationsApi,
	getConversationsByIdApi,
	getConversationsByIdDoctorsApi,
	getConversationsByIdMessagesApi,
	postConversationsByIdMessagesApi,
	putConversationsByIdMessagesByMessageIdApi,
	getDoctorPatientsByIdConversationApi,
	getPatientsByIdProfileApi,
	getAuthMeApi,
	getMeAccountProfileApi,
	getDoctorProfileApi,
	getReplyTemplatesApi,
	postReplyTemplatesApi
} from '@/api/frontApikit.js'

export default {
	name: 'MessagePop',
	props: {
		showInput: {
			type: Boolean,
			default: true
		},
		role: {
			type: String,
			default: 'CAREGIVER'
		},
		patientId: {
			type: [Number, String],
			default: ''
		},
		conversationId: {
			type: [Number, String],
			default: ''
		},
		currentUserId: {
			type: [Number, String],
			default: ''
		},
		customNavigation: {
			type: Boolean,
			default: false
		}
	},
	data() {
		return {
			editRecordPopupVisible: false,
			editRecordForm: {
				originContent: '',
				newContent: '',
				editorName: '',
				editTime: ''
			},
			archivePopupVisible: false,
			memberPopupVisible: false,
			chatMessagesLoading: false,
			membersLoading: false,
			profileLoading: false,
			chatSending: false,
			editSaving: false,
			chatInput: '',
			chatError: '',
			currentConversation: null,
			conversationMembers: [],
			patientProfile: null,
			resolvedConversationId: '',
			csResolving: false,
			chatMessages: [],
			chatScrollIntoView: '',
			chatMessagesSignature: '',
			chatPollTimer: null,
			chatScrollTimer: null,
			currentUser: {},
			currentUserAvatar: '',
			failedChatAvatars: {},
			doctorDictId: '',
			mentionDoctors: [],
			mentionPickerVisible: false,
			mentionLoading: false,
			selectedMentionDoctorIds: [],
			editMessagePopupVisible: false,
			editingMessage: null,
			editForm: {
				originalText: '',
				newText: ''
			},
			showTemplatePanel: false,
			inputText: '',
			templateList: [],
			menuButtonRect: null
		}
	},
	computed: {
		navigationHeaderStyle() {
			if (!this.customNavigation) return {}
			const statusBarHeight = this.getStatusBarHeight()
			const menu = this.menuButtonRect || {}
			const menuBottom = Number(menu.bottom || 0)
			const topInset = menuBottom > statusBarHeight
				? menuBottom + 8
				: statusBarHeight + 52
			return { paddingTop: topInset + 'px' }
		},
		// 【既往病史】拼接
		pastMedicalHistoryText() {
			const mr = this.patientProfile?.medicalRecord || {}
			const list = []
			if (mr.hypertension) list.push('高血压：' + mr.hypertension)
			if (mr.heartDisease) list.push('心脏病：' + mr.heartDisease)
			if (mr.diabetes) list.push('糖尿病：' + mr.diabetes)
			if (mr.cerebrovascular) list.push('脑血管病：' + mr.cerebrovascular)
			if (mr.respiratory) list.push('呼吸系统疾病：' + mr.respiratory)
			if (mr.kidneyDisease) list.push('肾脏疾病：' + mr.kidneyDisease)
			if (mr.liverDisease) list.push('肝脏疾病：' + mr.liverDisease)
			if (mr.infectiousHistory) list.push('传染病史：' + mr.infectiousHistory)
			if (mr.viralHepatitis) list.push('病毒性肝炎：' + mr.viralHepatitis)
			if (mr.allergyHistory) list.push('过敏史：' + mr.allergyHistory)
			if (mr.smokingDrinking) list.push('烟酒史：' + mr.smokingDrinking)
			return list.length ? list.join('；') : '无既往特殊病史'
		},
		// 【既往手术史】
		pastSurgeryHistoryText() {
			const mr = this.patientProfile?.medicalRecord || {}
			if (mr.surgeryHistory) return mr.surgeryHistory
			// 同时也可以带上本次手术信息（patient里的手术）可选
			// else if(this.patientProfile.surgeryInfo) return this.patientProfile.surgeryInfo
			return '无既往手术史'
		},
		// 【主治医生 + 主诊（管床）医生】
		doctorInfoText() {
			const sr = this.patientProfile?.serviceRelations || {}
			const arr = []
			if (sr.doctor?.name) arr.push('责任医生：' + sr.doctor.name)
			if (sr.attendingDoctor?.name) arr.push('主诊医师：' + sr.attendingDoctor.name)
			return arr.length ? arr.join('；') : '暂未分配医生'
		},
		normalizedRole() {
			const role = String(this.role || 'CAREGIVER').toUpperCase()
			if (role === 'DOCTOR') return 'DOCTOR'
			if (role === 'CS' || role === 'CUSTOMER_SERVICE' || role === 'AGENT') return 'CS'
			return 'CAREGIVER'
		},
		canWrite() {
			return this.normalizedRole === 'CAREGIVER' || this.normalizedRole === 'CS'
		},
		isReadonly() {
			return !this.canWrite
		},
		activeConversationId() {
			if (this.resolvedConversationId) return this.resolvedConversationId
			return this.normalizedRole === 'DOCTOR'
				? (this.patientId || this.conversationId || '')
				: (this.conversationId || this.patientId || '')
		},
		conversationSeed() {
			return this.normalizedRole === 'DOCTOR'
				? String(this.patientId || this.conversationId || '')
				: String(this.conversationId || this.patientId || '')
		},
		inputPlaceholder() {
			return this.canWrite ? '在多学科群内沟通（客服、医助、客户全员可见）' : '医生端仅可查看群聊消息'
		},
		chatTitle() {
			return this.displayPatientName
		},
		chatSubtitle() {
			return (this.currentConversation && (this.currentConversation.hospitalSurgery || this.currentConversation.subtitle)) ||
				(this.patientProfile && this.patientProfile.hospital && this.patientProfile.hospital !== '暂无医院信息' ? this.patientProfile.hospital : '多学科随诊群沟通')
		},
		displayPatientName() {
			const conversation = this.currentConversation || {}
			return (this.patientProfile && this.patientProfile.name) ||
				conversation.name ||
				conversation.patientName ||
				'健康管理群'
		},
		groupStatusText() {
			return this.isReadonly ? '只读记录' : `${this.groupMemberCount}人多学科群`
		},
		groupDisplayName() {
			const conversation = this.currentConversation || {}
			return conversation.groupName || conversation.group_name || '健康管理群'
		},
		groupMemberCount() {
			const conversation = this.currentConversation || {}
			const keys = ['memberCount', 'memberTotal', 'userCount', 'participantCount', 'membersCount', 'totalMemberCount', 'peopleCount']
			for (let index = 0; index < keys.length; index += 1) {
				const count = Number(conversation[keys[index]])
				if (Number.isFinite(count) && count > 0) return count
			}
			return this.conversationMembers.length || 4
		},
		roleChips() {
			return [
				{ key: 'service', label: '客服', icon: 'kefu-ermai', color: '#059669' },
				{ key: 'patient', label: `客户(${this.displayPatientName})`, icon: 'account-fill', color: '#c26a12' },
				{ key: 'assistant', label: '医生助理', icon: 'server-fill', color: '#2563ff' },
				{ key: 'robot', label: '机器人', icon: 'android-fill', color: '#7c3aed' }
			]
		}
	},
	watch: {
		conversationMembers() {
			this.refreshMessageAvatars()
		},
		conversationSeed: {
			immediate: true,
			handler() {
				this.resetChatState()
				this.$nextTick(() => this.loadConversation(true))
			}
		}
	},
	created() {
		this.currentUser = this.readCurrentUser()
		this.initNavigationMetrics()
		this.resolveDoctorDictId()
		this.loadCurrentUserProfile()
		if (this.currentUser.role == 'CS') {
			this.getTemplateList()

		}
	},
	mounted() {
		this.startChatPolling()


	},
	beforeDestroy() {
		this.stopChatPolling()
		if (this.chatScrollTimer) {
			clearTimeout(this.chatScrollTimer)
			this.chatScrollTimer = null
		}
	},
	methods: {


		async getTemplateList() {
			try {
				const res = await getReplyTemplatesApi({
					terminal: 'MOBILE',
					role: 'CS'
				})
				console.log('模板接口返回：', res)
				this.templateList = res

			} catch (error) {
				console.error('拉取模板失败', error)
			}
		},

		showTemplate() {
			this.showTemplatePanel = true;

		},
		replaceTemplateVars(rawText) {
			if (!rawText) return ''
			const profile = this.patientProfile || {};
			console.log(profile)
			const map = {
				'{{用户姓名}}': profile.name || '患者',
				'{{复查时间}}': profile.recheckTime || '待确认'
			}
			let result = rawText
			// for (const [placeholder, val] of Object.entries(map)) {
			// 	result = result.replace(new RegExp(placeholder, 'g'), val)
			// }
			return result
		},

		onSelectTemplate(item) {
			this.chatInput = this.replaceTemplateVars(item.content)
		},

		async handleSaveAsTemplate() {
			const val = this.chatInput.trim()
			if (!val) {
				uni.showToast({ title: '输入内容不能为空', icon: 'none' })
				return
			}

			// 格式化 yyyymmdd
			const now = new Date()
			const y = now.getFullYear()
			const m = String(now.getMonth() + 1).padStart(2, '0')
			const d = String(now.getDate()).padStart(2, '0')
			const dateStr = `${y}${m}${d}`

			try {
				const data = {
					"type": "通用",
					"common": 1,
					"terminalsJson": "[\"MOBILE\"]",
					"rolesJson": "[\"CS\"]",
					name: `移动端快速模板${dateStr}`,
					content: val
				}
				const res = await postReplyTemplatesApi(data)
				console.log('保存模板接口返回：', res)
				uni.showToast({ title: '保存成功' })
				await this.getTemplateList()
			} catch (error) {
				console.error('保存模板失败', error)
				uni.showToast({ title: '保存失败，请重试', icon: 'none' })
			}
		},


		openEditRecordPopup(msg) {
			console.log(msg.raw)

			// 后端返回原始内容存在 msg.raw.originContent / msg.originalContent，这里兼容
			this.editRecordForm.originContent = msg.raw?.originalText || msg.raw?.originalText || '暂无原始内容'
			this.editRecordForm.newContent = msg.raw?.content
			this.editRecordForm.editorName = msg.raw?.senderName
			this.editRecordForm.editTime = this.formatDateTime(msg.raw?.editedAt)
			this.editRecordPopupVisible = true
		},
		closeEditRecordPopup() {
			this.editRecordPopupVisible = false
			this.editRecordForm = {
				originContent: '',
				newContent: '',
				editorName: '',
				editTime: ''
			}
		},

		close() {
			this.$emit('close')
		},
		initNavigationMetrics() {
			if (!this.customNavigation) return
			try {
				if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
					const rect = uni.getMenuButtonBoundingClientRect()
					if (rect && rect.bottom) this.menuButtonRect = rect
				}
			} catch (error) {
				console.warn('[messagePop] 获取微信胶囊位置失败', error)
			}
		},
		getStatusBarHeight() {
			try {
				const systemInfo = uni.getSystemInfoSync()
				return Number(systemInfo.statusBarHeight || 0)
			} catch (error) {
				return 0
			}
		},
		resetChatState() {
			this.archivePopupVisible = false
			this.memberPopupVisible = false
			this.closeEditMessage()
			this.failedChatAvatars = {}
			this.currentConversation = null
			this.conversationMembers = []
			this.patientProfile = null
			this.resolvedConversationId = ''
			this.csResolving = false
			this.chatMessages = []
			this.chatMessagesSignature = ''
			this.chatInput = ''
			this.chatError = ''
			this.chatScrollIntoView = ''
			this.mentionDoctors = []
			this.selectedMentionDoctorIds = []
			this.mentionPickerVisible = false
		},
		async loadConversation(manualLoading) {
			if (this.normalizedRole === 'CS') {
				await this.loadCsConversation(manualLoading)
				return
			}
			if (!this.activeConversationId) {
				this.chatError = '群聊会话尚未就绪'
				return
			}
			if (manualLoading) this.chatMessagesLoading = true
			try {
				if (this.normalizedRole === 'DOCTOR') {
					await this.loadDoctorConversation()
				} else {
					await Promise.all([
						this.loadCaregiverConversationDetail(),
						this.loadChatMessages(false)
					])
				}
				this.chatError = ''
				this.scrollChatToBottom()
			} catch (error) {
				this.chatError = '消息加载失败，可稍后重试'
				this.handleError(error, '消息加载失败')
			} finally {
				if (manualLoading) this.chatMessagesLoading = false
			}
		},
		async loadCsConversation(manualLoading) {
			if (manualLoading) this.chatMessagesLoading = true
			try {
				const conversationId = await this.resolveCsConversationId()
				if (!conversationId) {
					this.chatError = '该患者暂无可沟通的健康管理群'
					return
				}
				await Promise.all([
					this.loadCsConversationDetail(),
					this.loadChatMessages(false)
				])
				this.chatError = ''
				this.scrollChatToBottom()
			} catch (error) {
				this.chatError = '消息加载失败，可稍后重试'
				this.handleError(error, '消息加载失败')
			} finally {
				if (manualLoading) this.chatMessagesLoading = false
			}
		},
		async resolveCsConversationId() {
			if (this.conversationId) return this.conversationId
			if (this.resolvedConversationId) return this.resolvedConversationId
			const patientId = this.patientId
			if (!patientId) return ''
			this.csResolving = true
			try {
				const result = await getConversationsApi({ page: 1, pageSize: 100 })
				const list = this.extractList(result)
				const matched = list.find(item =>
					String(item.patientId || item.patient_id || item.patientID || '') === String(patientId)
				)
				const conversationId = matched && (matched.id || matched.conversationId) ? (matched.id || matched.conversationId) : ''
				this.resolvedConversationId = conversationId
				return conversationId
			} finally {
				this.csResolving = false
			}
		},
		async loadCsConversationDetail() {
			const id = this.activeConversationId
			const detail = await getConversationsByIdApi({ id })
			const conversation = this.normalizeConversation(detail || {})
			conversation.id = conversation.id || id
			if (!conversation.patientId && this.patientId) conversation.patientId = this.patientId
			this.currentConversation = conversation
			this.conversationMembers = this.extractMembers(conversation)
			this.loadMentionDoctors()
		},
		async loadDoctorConversation() {
			const result = await getDoctorPatientsByIdConversationApi({ id: this.activeConversationId })
			const data = result || {}
			const conversation = this.normalizeConversation(
				Object.assign({}, data.groupMeta || {}, data.conversation || {}, {
					patient: data.patient || data.archive || data.profile || {}
				})
			)
			conversation.id = conversation.id || this.activeConversationId
			conversation.patientId = conversation.patientId || this.activeConversationId
			this.currentConversation = conversation
			this.conversationMembers = this.extractMembers(conversation, {
				members: data.members,
				groupMeta: data.groupMeta
			})
			const profileSource = data.patient || data.archive || data.profile || data.groupMeta || conversation
			this.patientProfile = this.normalizePopupProfile(profileSource)
			this.applyMessages(data.messages || [])
		},
		async loadCaregiverConversationDetail() {
			try {
				const detail = await getConversationsByIdApi({ id: this.activeConversationId })
				const conversation = this.normalizeConversation(detail || {})
				conversation.id = conversation.id || this.activeConversationId
				this.currentConversation = conversation
				this.conversationMembers = this.extractMembers(conversation)

				this.patientProfile = this.normalizePopupProfile(conversation.patient || conversation.patientInfo || conversation)
				this.loadMentionDoctors()
			} catch (error) {
				this.currentConversation = Object.assign({ id: this.activeConversationId }, this.currentConversation || {})
			}
		},
		async loadChatMessages(manualLoading) {

			if (!this.activeConversationId) return
			if (manualLoading) this.chatMessagesLoading = true
			try {
				if (this.normalizedRole === 'DOCTOR') {
					await this.loadDoctorConversation()
				} else {
					const result = await getConversationsByIdMessagesApi({ id: this.activeConversationId, size: 50 })
					this.applyMessages(this.extractList(result))
				}
			} catch (error) {
				if (manualLoading) this.chatError = '消息加载失败，可稍后重试'
				this.handleError(error, '消息加载失败')
			} finally {
				if (manualLoading) this.chatMessagesLoading = false
			}
		},
		applyMessages(list) {
			const nextMessages = (list || []).map((item, index) => this.normalizeChatMessage(item, index))
			const nextSignature = this.buildChatMessagesSignature(nextMessages)
			if (nextSignature === this.chatMessagesSignature) return
			this.chatMessages = nextMessages
			this.chatMessagesSignature = nextSignature
			this.scrollChatToBottom()
		},
		buildChatMessagesSignature(messages) {
			return (messages || []).map(msg =>
				[msg.id, msg.type, msg.name, msg.avatar, msg.imageUrl, msg.content, msg.isEdited ? 1 : 0, msg.time, msg.mentionMe ? 1 : 0, (msg.mentionDoctorIds || []).join(',')].join('~')
			).join('|')
		},
		refreshMessageAvatars() {
			if (!this.chatMessages.length) return
			const hasMissingAvatar = this.chatMessages.some(message => !message.avatar && !this.failedChatAvatars[message.id])
			if (!hasMissingAvatar) return
			this.chatMessages = this.chatMessages.map(message => {
				if (this.failedChatAvatars[message.id]) return Object.assign({}, message, { avatar: '' })
				if (message.avatar) return message
				let avatar = ''
				if (message.type === 'mine') avatar = this.getCurrentUserAvatar()
				if (!avatar) avatar = this.findMemberAvatar(message)
				return avatar ? Object.assign({}, message, { avatar }) : message
			})
			this.chatMessagesSignature = this.buildChatMessagesSignature(this.chatMessages)
		},
		startChatPolling() {
			this.stopChatPolling()
			this.chatPollTimer = setInterval(() => {
				if (!this.archivePopupVisible && !this.memberPopupVisible && !this.editMessagePopupVisible && !this.chatSending) {
					this.loadChatMessages(false)
				}
			}, 15000)
		},
		stopChatPolling() {
			if (this.chatPollTimer) {
				clearInterval(this.chatPollTimer)
				this.chatPollTimer = null
			}
		},
		scrollChatToBottom() {
			this.$nextTick(() => {
				const index = this.chatMessages.length - 1
				if (index < 0) return
				if (this.chatScrollTimer) clearTimeout(this.chatScrollTimer)
				this.chatScrollTimer = setTimeout(() => {
					this.chatScrollIntoView = 'chatMsg' + index
				}, 60)
			})
		},
		openArchivePopup() {
			this.archivePopupVisible = true
			this.loadPatientProfile()
		},
		closeArchivePopup() {
			this.archivePopupVisible = false
		},
		openMemberPopup() {
			this.memberPopupVisible = true
			this.loadConversationMembers()
		},
		closeMemberPopup() {
			this.memberPopupVisible = false
		},
		async loadConversationMembers() {
			this.membersLoading = true
			try {
				if (this.normalizedRole === 'DOCTOR') {
					await this.loadDoctorConversation()
				} else if (this.normalizedRole === 'CS') {
					await this.loadCsConversationDetail()
				} else {
					await this.loadCaregiverConversationDetail()
				}
			} catch (error) {
				this.handleError(error, '群成员加载失败')
			} finally {
				this.membersLoading = false
			}
		},
		async loadPatientProfile() {
			this.profileLoading = true
			try {
				await this.loadRolePatientProfile()
			} catch (error) {
				this.patientProfile = this.patientProfile || this.normalizePopupProfile(this.currentConversation || {})
				this.handleError(error, '患者档案加载失败')
			} finally {
				this.profileLoading = false
			}
		},
		async loadRolePatientProfile() {
			const patientId = this.resolvePatientId()
			if (!patientId) {
				this.patientProfile = this.normalizePopupProfile(this.currentConversation || {})
				return
			}
			const profile = await getPatientsByIdProfileApi({ id: patientId })
			const payload = profile || {}
			const patient = payload.patient || {}
			const medicalRecord = payload.medicalRecord || {}
			const hasMedicalRecord = Object.keys(medicalRecord).length > 0
			this.patientProfile = this.normalizePopupProfile(
				Object.assign({}, patient, {
					medicalRecord,
					hasMedicalRecord,
					serviceRelations: payload.serviceRelations || {},
					profileTags: payload.tags || [],
					attachmentCount: payload.attachmentCount || 0
				})
			)
		},
		resolvePatientId() {
			if (this.patientId) return this.patientId
			const conversation = this.currentConversation || {}
			return conversation.patientId || conversation.patient_id || conversation.patientID || ''
		},
		// 拉取当前群已配置的医生名单，供客服发送 @ 提醒时选择
		async loadMentionDoctors() {
			if (this.normalizedRole !== 'CS' || !this.activeConversationId) return
			this.mentionLoading = true
			try {
				const result = await getConversationsByIdDoctorsApi({ id: this.activeConversationId })
				const list = this.extractList(result)
				this.mentionDoctors = list.map((item, index) => this.normalizeMentionDoctor(item, index)).filter(item => item.id)
			} catch (error) {
				this.mentionDoctors = []
			} finally {
				this.mentionLoading = false
			}
		},
		normalizeMentionDoctor(raw, index) {
			if (raw === null || raw === undefined) return { id: '' }
			if (typeof raw === 'number' || typeof raw === 'string') {
				return { id: String(raw), name: '医生' + (index + 1) }
			}
			const source = raw || {}
			const id = source.id || source.doctorId || source.doctorDictId || source.dictId || ''
			const name = source.name || source.doctorName || source.staffName || source.realName ||
				source.nickname || source.userName || ('医生' + (index + 1))
			const dept = source.departmentName || source.deptName || source.department || source.title || ''
			return { id: String(id), name, dept }
		},
		openMentionPicker() {
			if (this.normalizedRole !== 'CS' || !this.canWrite || this.chatSending) return
			if (!this.mentionDoctors.length) {
				this.loadMentionDoctors().then(() => {
					if (this.mentionDoctors.length) this.mentionPickerVisible = true
					else uni.showToast({ title: '该群暂无可 @ 的医生', icon: 'none' })
				})
				return
			}
			this.mentionPickerVisible = true
		},
		closeMentionPicker() {
			this.mentionPickerVisible = false
		},
		toggleMentionDoctor(doctor) {
			if (!doctor || !doctor.id) return
			const id = String(doctor.id)
			const index = this.selectedMentionDoctorIds.indexOf(id)
			if (index > -1) {
				this.selectedMentionDoctorIds.splice(index, 1)
			} else {
				this.selectedMentionDoctorIds.push(id)
			}
		},
		isDoctorSelected(id) {
			return this.selectedMentionDoctorIds.indexOf(String(id)) > -1
		},
		removeMentionDoctor(id) {
			const index = this.selectedMentionDoctorIds.indexOf(String(id))
			if (index > -1) this.selectedMentionDoctorIds.splice(index, 1)
		},
		getMentionDoctorName(id) {
			const matched = this.mentionDoctors.find(item => String(item.id) === String(id))
			return matched ? matched.name : '医生'
		},
		clearMentionSelection() {
			this.selectedMentionDoctorIds = []
			this.mentionPickerVisible = false
		},
		async sendChatMessage() {
			if (!this.showInput || !this.canWrite) return
			const text = String(this.chatInput || '').trim()
			if (!text) {
				uni.showToast({ title: '请输入消息内容', icon: 'none' })
				return
			}
			if (!this.activeConversationId) {
				uni.showToast({ title: '群聊会话尚未就绪', icon: 'none' })
				return
			}
			if (this.chatSending) return
			const senderType = this.getCurrentSenderType()
			const clientSeq = senderType.toLowerCase() + '_' + Date.now() + '_' + Math.random().toString(16).slice(2)
			const mentionDoctorIds = this.normalizedRole === 'CS' ? this.selectedMentionDoctorIds.slice() : []
			const localMessage = {
				id: clientSeq,
				type: 'mine',
				name: this.getCurrentUserName(),
				roleText: this.getRoleText(senderType),
				avatar: this.getCurrentUserAvatar(),
				senderType,
				senderId: this.resolveCurrentUserId(),
				messageId: '',
				clientSeq,
				msgType: 'text',
				isEdited: false,
				content: text,
				mentionDoctorIds,
				mentionMe: false,
				time: this.formatDateTime(new Date()),
				sending: true,
				failed: false,
				raw: { extraJson: JSON.stringify({ mentionDoctorIds }) }
			}
			this.chatMessages.push(localMessage)
			this.chatInput = ''
			this.chatSending = true
			this.chatMessagesSignature = ''
			this.scrollChatToBottom()
			try {
				const payload = {
					id: this.activeConversationId,
					type: 'TEXT',
					content: text,
					senderType,
					clientSeq
				}
				if (mentionDoctorIds.length) {
					payload.mentionDoctorIds = mentionDoctorIds
					payload.extraJson = JSON.stringify({ mentionDoctorIds })
				}
				await postConversationsByIdMessagesApi(payload)
				await this.loadChatMessages(false)
				this.clearMentionSelection()
				this.$emit('refresh')
				// 发送成功关闭模板面板
				this.showTemplatePanel = false
			} catch (error) {
				localMessage.sending = false
				localMessage.failed = true
				this.chatInput = text
				this.handleError(error, '消息发送失败')
				//  发送失败也关掉
				this.showTemplatePanel = false
			} finally {
				this.chatSending = false
				this.scrollChatToBottom()
			}
		},

		canEditChatMessage(msg) {
			if (!this.canWrite || !msg || msg.type !== 'mine' || msg.msgType !== 'text' || msg.sending || msg.failed) return false
			if (['AI', 'SYSTEM'].indexOf(String(msg.senderType || '').toUpperCase()) > -1) return false
			if (!msg.messageId) return false
			const senderId = String(msg.senderId || '').trim()
			const currentId = String(this.resolveCurrentUserId() || '').trim()
			if (senderId && currentId) return senderId === currentId
			if (!senderId && !currentId && msg.senderType === this.getCurrentSenderType()) return true
			return false
		},
		openEditMessage(msg) {
			if (!this.canEditChatMessage(msg)) {
				uni.showToast({ title: '仅可编辑本人发送的文本消息', icon: 'none' })
				return
			}
			this.editingMessage = msg
			this.editForm = {
				originalText: msg.content || '',
				newText: msg.content || ''
			}
			this.editMessagePopupVisible = true
		},
		closeEditMessage() {
			this.editMessagePopupVisible = false
			this.editingMessage = null
			this.editForm = {
				originalText: '',
				newText: ''
			}
		},
		async submitEditMessage() {
			const newText = String(this.editForm.newText || '').trim()
			if (!this.editingMessage || !this.activeConversationId) return
			if (!newText) {
				uni.showToast({ title: '消息内容不能为空', icon: 'none' })
				return
			}
			if (newText === this.editingMessage.content) {
				uni.showToast({ title: '消息内容未修改', icon: 'none' })
				return
			}
			if (this.editSaving) return
			this.editSaving = true
			uni.showLoading({ title: '保存中...', mask: true })
			try {
				await putConversationsByIdMessagesByMessageIdApi({
					id: this.activeConversationId,
					messageId: this.editingMessage.messageId,
					content: newText,
					newText
				})
				const target = this.editingMessage
				uni.showToast({ title: '消息已更新', icon: 'success' })
				this.closeEditMessage()
				await this.loadChatMessages(false)
				const targetId = target.messageId || target.id
				const index = this.chatMessages.findIndex(item => String(item.messageId || item.id) === String(targetId))
				if (index > -1) {
					this.$set(this.chatMessages, index, Object.assign({}, this.chatMessages[index], {
						messageId: this.chatMessages[index].messageId || targetId,
						content: newText,
						isEdited: true,
						editedAt: this.formatDateTime(new Date())
					}))
				}
				this.$emit('refresh')
			} catch (error) {
				this.handleError(error, '编辑消息失败')
			} finally {
				this.editSaving = false
				uni.hideLoading()
			}
		},
		extractList(data) {
			if (Array.isArray(data)) return data
			if (!data) return []
			if (Array.isArray(data.messages)) return data.messages
			if (Array.isArray(data.conversations)) return data.conversations
			if (Array.isArray(data.list)) return data.list
			if (Array.isArray(data.records)) return data.records
			if (Array.isArray(data.rows)) return data.rows
			if (Array.isArray(data.items)) return data.items
			if (Array.isArray(data.data)) return data.data
			return []
		},
		normalizeConversation(item) {
			const source = item || {}
			const patient = source.patient || source.patientInfo || {}
			const hospital = source.hospital || source.hospitalName || patient.hospitalName || ''
			const department = source.department || source.deptName || patient.department || ''
			const surgeryType = source.surgeryType || source.surgeryName || patient.surgeryType || ''
			return Object.assign({}, source, {
				id: source.id || source.conversationId || source.chatId || this.activeConversationId,
				patientId: source.patientId || source.patient_id || source.patientID || patient.id || '',
				name: source.name || source.title || source.patientName || patient.name || '',
				groupName: source.groupName || source.group_name || patient.groupName || '健康管理群',
				hospitalSurgery: [hospital, department, surgeryType].filter(Boolean).join(' · ')
			})
		},
		extractMembers(conversation, extra) {
			const rawList = []
			const context = conversation || {}
			const snapshot = this.parseMembersSnapshot(context)
			snapshot.forEach(item => rawList.push(item))
			const containers = [
				context.members,
				context.participants,
				context.users,
				context.memberList,
				context.membersJson,
				extra && extra.members,
				extra && extra.groupMeta && extra.groupMeta.members
			]
			containers.forEach(list => {
				if (Array.isArray(list)) list.forEach(item => rawList.push(item))
			})
				;[
					{ data: context.patient, role: 'PATIENT' },
					{ data: context.customer, role: 'PATIENT' },
					{ data: context.cs, role: 'CS' },
					{ data: context.customerService, role: 'CS' },
					{ data: context.assistant, role: 'DOCTOR_ASSISTANT' },
					{ data: context.doctorAssistant, role: 'DOCTOR_ASSISTANT' },
					{ data: context.caregiver, role: 'CAREGIVER' },
					{ data: context.escort, role: 'CAREGIVER' },
					{ data: context.ai, role: 'AI' },
					{ data: context.bot, role: 'AI' }
				].forEach(item => {
					if (item.data && typeof item.data === 'object') {
						rawList.push(Object.assign({ role: item.data.role || item.role }, item.data))
					}
				})
			const exists = {}
			const members = []
			rawList.map((item, index) => this.normalizeMember(item, index)).forEach(item => {
				if (!item.name) return false
				const keys = this.getMemberIdentityKeys(item)
				const duplicateKey = keys.find(key => exists[key])
				if (duplicateKey) {
					const existing = members.find(member => this.getMemberIdentityKeys(member).indexOf(duplicateKey) > -1)
					if (existing && !existing.role && item.role) existing.role = item.role
					return
				}
				keys.forEach(key => { exists[key] = true })
				// console.log(item)
				members.push(item)
			})
			return members
		},
		getMemberIdentityKeys(member) {
			const name = this.normalizeMemberIdentityValue(member.name)
			const role = String(member.role || '').toUpperCase()
			const keys = [`role:${role}:name:${name}`, `name:${name}`]
			const id = this.normalizeMemberIdentityValue(member.id)
			const phone = this.normalizeMemberIdentityValue(member.phone || member.mobile || member.contactPhone || member.telephone)
			if (id && id.indexOf('member_') !== 0) keys.push(`id:${id}`)
			if (phone && !/^1\d{10}$/.test(phone) === false) keys.push(`phone:${phone}`)
			return keys
		},
		normalizeMemberIdentityValue(value) {
			return String(value || '').trim().replace(/\s+/g, '').toLowerCase()
		},
		parseMembersSnapshot(conversation) {
			if (!conversation) return []
			let payload = conversation.membersJson !== undefined ? conversation.membersJson : conversation.members_json
			if (typeof payload === 'string') {
				try {
					payload = JSON.parse(payload)
				} catch (error) {
					return []
				}
			}
			return this.normalizeMembersPayload(payload)
		},
		normalizeMembersPayload(payload) {
			if (!payload) return []
			if (Array.isArray(payload)) return payload
			if (typeof payload !== 'object') return []
			const result = []
			const roleMap = {
				patient: 'PATIENT',
				customer: 'PATIENT',
				client: 'PATIENT',
				cs: 'CS',
				customerService: 'CS',
				assistant: 'DOCTOR_ASSISTANT',
				doctorAssistant: 'DOCTOR_ASSISTANT',
				caregiver: 'CAREGIVER',
				escort: 'CAREGIVER',
				ai: 'AI',
				bot: 'AI'
			}
			['members', 'list', 'users', 'participants', 'memberList'].forEach(key => {
				if (Array.isArray(payload[key])) result.push(...payload[key])
			})
			Object.keys(roleMap).forEach(key => {
				const value = payload[key]
				if (Array.isArray(value)) {
					value.forEach(item => result.push(typeof item === 'object' ? Object.assign({ role: item.role || roleMap[key] }, item) : item))
				} else if (value && typeof value === 'object') {
					result.push(Object.assign({ role: value.role || roleMap[key] }, value))
				}
			})
			return result
		},
		normalizeMember(raw, index) {
			if (typeof raw === 'string' || typeof raw === 'number') {
				const parsed = this.parseMemberIdentityText(String(raw))
				// console.log(12334,parsed)
				return {
					id: `member_${index}`,
					name: parsed.name || String(raw),
					avatar: '',
					role: parsed.role,
					roleText: this.getRoleText(parsed.role),
					remark: '群成员'
				}
			}
			const source = raw || {}
			const nested = source.user || source.profile || source.member || {}
			const data = Object.assign({}, nested, source)
			const rawRole = data.role || data.roleCode || data.roleType || data.roleName ||
				data.senderType || data.senderRole || data.userType || data.memberRole || data.memberType ||
				data.type || data.identity || data.staffType || data.actorType ||
				data.participantRole || data.conversationRole || data.position || data.jobTitle || data.groupRole || ''
			const role = this.normalizeRoleValue(rawRole)
			const baseRemark = data.remark || data.description || data.title || data.department || data.hospitalName || ''
			const nameText = data.name || data.nickname || data.staffName || data.patientName ||
				data.userName || data.realName || data.memberName || data.displayName || ''
			const parsed = this.parseMemberIdentityText(nameText, role)
			const memberRole = parsed.role || role ||
				this.normalizeRoleValue(baseRemark) ||
				this.scanRoleFromMemberData(data)
			return {
				id: data.id || data.userId || data.memberId || `member_${index}`,
				userId: data.userId || data.staffId || data.doctorId || data.escortId || data.caregiverId || data.memberId || '',
				name: parsed.name || data.name || data.nickname || data.staffName || data.patientName || '',
				avatar: this.normalizeAvatarUrl(data),
				phone: data.phone || data.mobile || data.contactPhone || data.telephone || '',
				role: memberRole,
				roleText: this.getRoleText(memberRole),
				remark: baseRemark || '群成员'
			}
		},
		parseMemberIdentityText(rawText, fallbackRole) {
			const text = String(rawText || '').trim()
			const rolePatterns = [
				{ role: 'AI', patterns: ['机器人', 'AI', '智能机器人'] },
				{ role: 'CS', patterns: ['CS', '人工客服', '客服'] },
				{ role: 'PATIENT', patterns: ['PATIENT', '患者'] },
				{ role: 'DOCTOR_ASSISTANT', patterns: ['DOCTOR_ASSISTANT', '医生助理', '医助'] },
				{ role: 'CAREGIVER', patterns: ['CAREGIVER', '陪诊师', '陪护'] },
				{ role: 'DOCTOR', patterns: ['DOCTOR', '医生'] }
			]
			for (let index = 0; index < rolePatterns.length; index += 1) {
				const item = rolePatterns[index]

				const pattern = item.patterns.find(keyword => text.indexOf(keyword) > -1)
				if (!pattern) continue
				const name = text
					.replace(new RegExp(`[（(]\\s*(人工)?${pattern}\\s*[)）]`, 'g'), '')
					.replace(new RegExp(`^(人工)?${pattern}\\s*[-—:：·]?\\s*`, 'g'), '')
					.replace(new RegExp(`\\s*[-—:：·]\\s*(人工)?${pattern}$`, 'g'), '')
					.trim()
				return { name: name || text, role: item.role }
			}
			return { name: text, role: fallbackRole || '' }
		},
		normalizePopupProfile(raw) {
			const source = raw || {}
			const patient = source.patient || source.patientInfo || source.userInfo || source.profile || {}
			const data = Object.assign({}, patient, source)
			const medicalRecord = data.medicalRecord || {}
			const diagnosis = data.diagnosis || data.diagnosisName || data.mainDiagnosis ||
				medicalRecord.admissionDiagnosis || medicalRecord.dischargeDiagnosis || data.disease || data.diseaseIntro || ''
			const surgery = data.surgeryType || data.surgeryName || data.operationType || data.operationName || ''
			const surgeryTime = data.surgeryTime || data.operationTime || data.surgeryDate || ''
			const gender = data.gender || data.sex || data.genderText || ''
			const genderText = gender === 'MALE' || gender === '男' || gender === 1
				? '男'
				: gender === 'FEMALE' || gender === '女' || gender === 2
					? '女'
					: gender
			const age = this.toNumber(data.age)
			const birthDate = data.birthDate || data.birthday || data.dateOfBirth || ''
			return {
				name: data.name || data.patientName || data.nickname || '未命名患者',
				avatar: this.normalizeAvatarUrl(data),
				age,
				ageText: age ? `${age}岁` : '年龄未填',
				gender,
				genderText,
				birthDate,
				genderAgeText: [genderText, age ? `${age}岁` : ''].filter(Boolean).join(' · ') || '性别年龄待补充',
				ageBirthText: [age ? `${age}岁` : '', birthDate].filter(Boolean).join(' / ') || '待补充',
				phone: this.maskPhone(data.phone || data.mobile || data.contactPhone || data.telephone || ''),
				inpatientNo: data.inpatientNo || data.hospitalNo || data.admissionNo || data.patientNo || '待补充',
				hospital: data.hospital || data.hospitalName || data.medicalInstitution || data.hospitalAddress || '暂无医院信息',
				diagnosis,
				diagnosisSource: data.diagnosisSource || data.sourceText || '',
				surgeryType: surgery,
				surgeryTime,
				surgeryInfo: surgery ? `${surgery}${surgeryTime ? `（${surgeryTime}）` : ''}` : '',
				medicalRecord,
				hasMedicalRecord: typeof source.hasMedicalRecord === 'boolean'
					? source.hasMedicalRecord
					: Object.keys(medicalRecord).length > 0,
				serviceRelations: source.serviceRelations || {}
			}
		},
		normalizeChatMessage(raw, index) {
			const source = raw || {}
			const senderType = this.normalizeSenderRole(
				source.senderType || source.senderRole || source.role || source.actor || ''
			)
			const wireType = String(source.type || source.msgType || source.messageType || 'TEXT').toUpperCase()
			let content = source.content || source.text || source.message || source.body || ''
			const isImageMessage = wireType === 'IMAGE' || wireType === 'IMAGE_MESSAGE' ||
				String(source.msgType || '').toLowerCase() === 'image'
			if ((wireType === 'HEALTH_CARD' || wireType === 'HEALTH' || source.msgType === 'health') && !content) content = '[健康卡片消息]'
			const mine = this.isMyChatMessage(source, senderType)
			let msgType = 'text'
			if (isImageMessage) msgType = 'image'
			if (wireType === 'HEALTH_CARD' || wireType === 'HEALTH' || source.msgType === 'health') msgType = 'health'
			const messageId = source.messageId || source.id || source.message_id || ''
			const senderId = source.senderId || source.sender_id || source.userId || source.staffId || ''
			const mentionDoctorIds = this.extractMentionDoctorIds(source)
			const mentionMe = this.isMentionedMe(mentionDoctorIds)
			const imageUrl = isImageMessage ? this.resolveChatImageUrl(source) : ''
			const senderName = source.senderName || source.staffName || source.name ||
				(mine ? this.getCurrentUserName() : (this.getRoleText(senderType) || '群成员'))
			const senderAvatar = this.normalizeAvatarUrl(source.sender || source.senderInfo || source.userInfo || {
				avatar: source.senderAvatar || source.avatar || source.avatarUrl || source.headImg || source.headImage || ''
			})
			const message = {
				id: messageId || source.clientSeq || `popup_msg_${index}`,
				messageId,
				clientSeq: source.clientSeq || '',
				senderType,
				senderId,
				type: mine ? 'mine' : 'other',
				name: senderName,
				avatar: senderAvatar || (mine ? this.getCurrentUserAvatar() : ''),
				roleText: this.getRoleText(senderType),
				msgType,
				content,
				imageUrl,
				imageError: false,
				mentionDoctorIds,
				mentionMe,
				time: this.formatDateTime(source.createTime || source.sendTime || source.time || source.updateTime),
				isEdited: source.isEdited === true || Number(source.isEdited || source.edited || 0) === 1 || !!source.editedAt,
				editedAt: source.editedAt || source.updateTime || '',
				sending: source.sending === true,
				failed: source.failed === true,
				raw: source
			}
			if (!message.avatar) message.avatar = this.findMemberAvatar(message)
			if (this.failedChatAvatars[message.id]) message.avatar = ''
			return message
		},
		resolveChatImageUrl(source) {
			const raw = source || {}
			let extra = raw.extraJson || raw.extra || {}
			if (typeof extra === 'string') {
				try {
					extra = JSON.parse(extra)
				} catch (error) {
					extra = {}
				}
			}
			const candidates = [raw.imageUrl, raw.image, raw.img, raw.photo, raw.fileUrl, raw.url,
				extra.imageUrl, extra.image, extra.img, extra.photo, extra.fileUrl, extra.url]
			for (let index = 0; index < candidates.length; index += 1) {
				const url = this.normalizeAvatarUrl(candidates[index])
				if (url) return url
			}
			let content = raw.content
			if (typeof content === 'string' && /^\s*[\[{]/.test(content)) {
				try {
					content = JSON.parse(content)
				} catch (error) {
					content = ''
				}
			}
			if (content && typeof content === 'object') {
				const contentUrl = this.normalizeAvatarUrl(content)
				if (contentUrl) return contentUrl
			} else if (typeof content === 'string' && this.isChatImagePath(content)) {
				return this.normalizeAvatarUrl(content)
			}
			return ''
		},
		isChatImagePath(value) {
			const path = String(value || '').trim()
			if (!path || path === '[图片消息]' || /\s/.test(path)) return false
			if (/^(https?:|wxfile:|blob:|data:image|file:|cloud:|\/?files\/|\/?api\/v1\/files\/|static\/|@\/|\.{1,2}\/)/i.test(path)) return true
			if (/^(chat|common|medical|attachment|avatar|checkin|meal|diet)\//i.test(path)) return true
			return /\.(?:png|jpe?g|gif|webp|bmp|svg|heic|heif)(?:[?#]|$)/i.test(path)
		},
		previewChatImage(message) {
			if (!message || !message.imageUrl) return
			const urls = this.chatMessages
				.filter(item => item.msgType === 'image' && item.imageUrl && !item.imageError)
				.map(item => item.imageUrl)
			uni.previewImage({
				current: message.imageUrl,
				urls: urls.length ? urls : [message.imageUrl]
			})
		},
		handleChatImageError(message) {
			if (message) message.imageError = true
		},
		// 解析消息 extraJson 中的 @ 医生库 ID 名单，兼容字符串/对象两种形态
		extractMentionDoctorIds(source) {
			const raw = source || {}
			let extra = raw.extraJson
			if (extra === undefined || extra === null || extra === '') {
				extra = raw.extra
			}
			let parsed = extra
			if (typeof extra === 'string') {
				try {
					parsed = JSON.parse(extra)
				} catch (error) {
					parsed = {}
				}
			}
			if (!parsed || typeof parsed !== 'object') return []
			const ids = parsed.mentionDoctorIds
			if (!Array.isArray(ids)) return []
			return ids.map(id => String(id)).filter(id => id !== '' && id !== 'undefined' && id !== 'null')
		},
		// 判断该消息是否 @ 了当前登录医生
		isMentionedMe(mentionDoctorIds) {
			const currentId = String(this.doctorDictId || '').trim()
			if (!currentId || !Array.isArray(mentionDoctorIds) || !mentionDoctorIds.length) return false
			return mentionDoctorIds.some(id => String(id) === currentId)
		},
		// 医生登录后拉取 /auth/me，取 doctorDictId 作为 @ 判定依据
		async resolveDoctorDictId() {
			const cached = this.currentUser && (this.currentUser.doctorDictId || this.currentUser.doctorId)
			if (cached) {
				this.doctorDictId = String(cached)
			}
			try {
				const result = await getAuthMeApi()
				const data = result || {}
				const dictId = data.doctorDictId
				if (dictId !== undefined && dictId !== null && dictId !== '') {
					this.doctorDictId = String(dictId)
				}
			} catch (error) {
				// 非医生角色或接口异常时静默降级，不影响聊天主流程
			}
		},
		isMyChatMessage(source, senderType) {
			if (['AI', 'SYSTEM'].indexOf(senderType) > -1) return false
			if (source.mine === true || source.self === true || source.fromMe === true || source.direction === 'outbound') return true
			const senderId = String(
				source.senderId ||
				source.sender_id ||
				source.userId ||
				source.staffId ||
				source.accountId ||
				''
			).trim()
			const currentId = String(this.resolveCurrentUserId() || '').trim()
			if (senderId && currentId) return senderId === currentId
			if (!senderId && !currentId && this.canWrite && senderType === this.getCurrentSenderType()) return true
			return false
		},
		resolveCurrentUserId() {
			const user = this.currentUser || {}
			return this.currentUserId ||
				user.id ||
				user.userId ||
				user.staffId ||
				user.memberId ||
				user.caregiverId ||
				user.escortId ||
				user.doctorId ||
				user.accountId ||
				user.uid ||
				''
		},
		extractAvatarUrl(source) {
			if (!source) return ''
			if (typeof source === 'string') return source.trim()
			if (typeof source !== 'object') return ''
			const nested = source.user || source.profile || source.staff || source.doctor || source.account || {}
			return source.avatar || source.avatarUrl || source.headImg || source.headImage ||
				source.photo || source.photoUrl || source.fileUrl || source.imageUrl ||
				nested.avatar || nested.avatarUrl || nested.headImg || nested.headImage ||
				nested.photo || nested.photoUrl || nested.fileUrl || nested.imageUrl || ''
		},
		normalizeAvatarUrl(value) {
			let path = this.extractAvatarUrl(value)
			if (!path || typeof path !== 'string') return ''
			path = path.trim()
			if (!path || path.charAt(0) === '{' || path.charAt(0) === '[') return ''
			if (/^\/\//.test(path)) path = 'https:' + path
			if (/^http:\/\//i.test(path)) path = path.replace(/^http:\/\//i, 'https://')
			if (/^(https?|wxfile|blob|data|file|cloud):/i.test(path)) return path
			if (/^[a-zA-Z]:[\\/]/.test(path)) return path
			if (/^@?\/?static\//i.test(path)) return '/' + path.replace(/^@?\//, '')
			const origin = 'https://followup.ijunyuan.cn'
			const apiBase = origin + '/api/v1'
			path = path.replace(/\\/g, '/')
			if (/^\/?api\/v1\//i.test(path)) return origin + '/' + path.replace(/^\/+/, '')
			if (/^\/?files\//i.test(path)) return apiBase + '/' + path.replace(/^\/+/, '')
			if (/^\/?avatar\//i.test(path)) return apiBase + '/files/' + path.replace(/^\/+/, '')
			if (path.charAt(0) === '/') return apiBase + path
			return apiBase + '/files/' + path.replace(/^\/+/, '')
		},
		async loadCurrentUserProfile() {
			try {
				const result = this.normalizedRole === 'DOCTOR'
					? await getDoctorProfileApi()
					: await getMeAccountProfileApi()
				const profile = result && (result.profile || result.doctor || result.staff || result.account || result.user)
					? (result.profile || result.doctor || result.staff || result.account || result.user)
					: (result || {})
				const avatar = this.normalizeAvatarUrl(profile)
				if (!avatar) return
				this.currentUserAvatar = avatar
				this.currentUser = Object.assign({}, this.currentUser, {
					avatar,
					avatarUrl: avatar,
					name: this.currentUser.name || profile.name || profile.realName || profile.doctorName || ''
				})
				try {
					const stored = this.readCurrentUser()
					uni.setStorageSync('userInfo', Object.assign({}, stored, {
						avatar,
						avatarUrl: avatar
					}))
				} catch (error) {}
				this.refreshMessageAvatars()
			} catch (error) {
				console.warn('[messagePop] 当前用户头像加载失败', error)
			}
		},
		findMemberAvatar(message) {
			if (!message || !Array.isArray(this.conversationMembers)) return ''
			const senderId = String(message.senderId || '').trim()
			const senderName = String(message.name || '').trim()
			let fallback = ''
			for (let index = 0; index < this.conversationMembers.length; index += 1) {
				const member = this.conversationMembers[index] || {}
				const memberIds = [member.userId, member.staffId, member.doctorId, member.escortId,
					member.caregiverId, member.memberId, member.id]
					.map(value => String(value || '').trim())
					.filter(Boolean)
				const sameId = !!(senderId && memberIds.indexOf(senderId) > -1)
				const sameName = !sameId && senderName && member.name && senderName === member.name &&
					(!senderId || !memberIds.length)
				if (!sameId && !sameName) continue
				const avatar = this.normalizeAvatarUrl(member.avatar)
				if (sameId && avatar) return avatar
				if (!fallback && avatar) fallback = avatar
			}
			return fallback
		},
		handleChatAvatarError(message) {
			if (!message || !message.id) return
			this.$set(this.failedChatAvatars, message.id, true)
			message.avatar = ''
		},
		normalizeSenderRole(role) {
			return this.normalizeRoleValue(role)
		},
		normalizeRoleValue(role) {
			const origin = String(role || '').trim()
			if (!origin) return ''
			const chinesePatterns = [
				{ role: 'DOCTOR_ASSISTANT', patterns: ['医生助理', '医助', '医师助理'] },
				{ role: 'AI', patterns: ['机器人', '智能', 'AI'] },
				{ role: 'CS', patterns: ['人工客服', '客服', '客户服务'] },
				{ role: 'PATIENT', patterns: ['患者'] },
				{ role: 'CAREGIVER', patterns: ['陪诊师', '陪护', '陪诊员'] },
				{ role: 'DOCTOR', patterns: ['医生', '医师'] },
				{ role: 'SYSTEM', patterns: ['系统'] }
			]
			for (let index = 0; index < chinesePatterns.length; index += 1) {
				const item = chinesePatterns[index]
				if (item.patterns.some(keyword => origin.indexOf(keyword) > -1)) return item.role
			}
			const text = String(role || '').toUpperCase()
			if (text === 'CS' || text.indexOf('CUSTOMER_SERVICE') > -1 || text === 'AGENT' || text.indexOf('SERVICE') > -1) return 'CS'
			if (text.indexOf('PATIENT') > -1 || text === 'CUSTOMER' || text.indexOf('CLIENT') > -1 || text === 'MEMBER' || text === 'USER') return 'PATIENT'
			if (text.indexOf('ASSISTANT') > -1) return 'DOCTOR_ASSISTANT'
			if (text.indexOf('CARE') > -1 || text.indexOf('ESCORT') > -1 || text.indexOf('STATION') > -1 || text.indexOf('COMPANION') > -1) return 'CAREGIVER'
			if (text.indexOf('DOCTOR') > -1 || text.indexOf('PHYSICIAN') > -1) return 'DOCTOR'
			if (text.indexOf('SYSTEM') > -1) return 'SYSTEM'
			if (text === 'AI' || text.indexOf('AI') > -1 || text.indexOf('ROBOT') > -1 || text.indexOf('BOT') > -1) return 'AI'
			return text
		},
		getRoleText(role) {
			const map = {
				AI: '机器人',
				ADMIN: '公司管理',
				HOSPITAL_ADMIN: '医院管理',
				CS: '客服',
				CAREGIVER: '陪诊师',
				DOCTOR: '医生',
				DOCTOR_ASSISTANT: '医生助理',
				PATIENT: '患者'
			}
			return map[role] || ''
		},
		getCurrentUserName() {
			const user = this.currentUser || {}
			return user.name || user.nickname || user.realName || user.userName || user.username ||
				(this.getRoleText(this.getCurrentSenderType()) || '医生')
		},
		getCurrentUserAvatar() {
			const user = this.currentUser || {}
			return this.currentUserAvatar || this.normalizeAvatarUrl(user)
		},
		getCurrentSenderType() {
			if (this.normalizedRole === 'CS') return 'CS'
			if (this.normalizedRole === 'DOCTOR') return 'DOCTOR'
			return 'CAREGIVER'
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
		samePatient(raw, fallback) {
			const source = raw || {}
			const patient = source.patient || source.patientInfo || source.userInfo || {}
			const data = Object.assign({}, patient, source)
			const leftId = String(data.patientId || data.id || data.userId || '')
			const rightId = String((fallback && (fallback.patientId || fallback.id)) || this.currentConversation && this.currentConversation.patientId || '')
			if (leftId && rightId && leftId === rightId) return true
			const name = (fallback && fallback.name) || (this.currentConversation && this.currentConversation.name) || ''
			return !!(name && (data.name === name || data.patientName === name))
		},
		handleError(error, fallback) {
			console.log(error)
			const message = (error && (error.message || error.errMsg)) || fallback || '请求失败'
			uni.showToast({
				title: fallback ? `${fallback}，请稍后重试` : message,
				icon: 'none',
				duration: 2200
			})

			console.warn('[messagePop]', fallback || message, error)
		},
		maskPhone(phone) {
			const value = String(phone || '').replace(/\s/g, '')
			if (!value) return '手机号待补充'
			if (/^1\d{10}$/.test(value)) return `${value.slice(0, 3)}****${value.slice(7)}`
			return value
		},
		toNumber(value) {
			const number = Number(value)
			return Number.isFinite(number) ? number : 0
		},
		formatDateTime(value) {
			if (!value) return ''
			const date = new Date(value)
			if (Number.isNaN(date.getTime())) return String(value)
			const month = String(date.getMonth() + 1).padStart(2, '0')
			const day = String(date.getDate()).padStart(2, '0')
			const hour = String(date.getHours()).padStart(2, '0')
			const minute = String(date.getMinutes()).padStart(2, '0')
			return `${month}-${day} ${hour}:${minute}`
		}
	}
}
</script>
<style scoped>
.full-chat-popup {
	width: 100vw;
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #f5f7fb;
	overflow: hidden;
}

.full-chat-header {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	padding: calc(20rpx + env(safe-area-inset-top)) 22rpx 18rpx;
	background: #fff;
}

.full-header-back,
.full-member-btn,
.full-archive-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.full-header-back {
	width: 58rpx;
	height: 58rpx;
	margin-right: 8rpx;
}

.full-header-main {
	flex: 1;
	min-width: 0;
}

.full-title-row {
	display: flex;
	align-items: center;
	min-width: 0;
}

.full-chat-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #172033;
	max-width: 330rpx;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.full-group-chip {
	margin-left: 12rpx;
	padding: 5rpx 14rpx;
	display: flex;
	align-items: center;
	border-radius: 999rpx;
	font-size: 20rpx;
	line-height: 1;
	flex-shrink: 0;
}

.full-group-chip.readonly {
	background: #fff4d6;
	color: #b86b00;
}

.full-group-chip.normal {
	background: #e9f2ff;
	color: #2563ff;
}

.full-chat-subtitle {
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #96a0b5;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.full-header-actions {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	margin-left: 12rpx;
}

.full-archive-btn {
	height: 52rpx;
	padding: 0 16rpx;
	margin-right: 12rpx;
	border: 1rpx solid #b9d0ff;
	border-radius: 999rpx;
	color: #2563ff;
	font-size: 22rpx;
	box-sizing: border-box;
}

.full-archive-btn text {
	margin-left: 4rpx;
}

.full-member-btn {
	height: 52rpx;
	padding: 0 16rpx;
	height: 58rpx;
	border: 1rpx solid #d8deea;
	border-radius: 999rpx;
	background: #fff;
	color: #374151;
	font-size: 22rpx;
	box-sizing: border-box;
}

.full-member-btn text {
	margin-left: 5rpx;
}

.readonly-notice {
	flex-shrink: 0;
	margin: 24rpx 16rpx;
	padding: 14rpx 18rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	background: #fff8e8;
	border: 1rpx solid #f0d89a;
	border-radius: 16rpx;
	box-sizing: border-box;
}

.readonly-notice-left {
	min-width: 0;
	display: flex;
	align-items: center;
}

.readonly-notice-text {
	margin-left: 8rpx;
	font-size: 21rpx;
	line-height: 30rpx;
	color: #a85a07;
}

.readonly-audit-text {
	margin-left: 18rpx;
	font-size: 22rpx;
	font-weight: 600;
	color: #d97706;
	flex-shrink: 0;
}

.full-role-row {
	flex-shrink: 0;
	padding: 0 24rpx 18rpx;
	display: flex;
	align-items: center;
	background: #fff;
	border-bottom: 1rpx solid #edf1f7;
	box-sizing: border-box;
	gap: 12rpx;
}

.full-role-label {
	font-size: 24rpx;
	color: #98a2b3;
	flex-shrink: 0;
}

.full-role-scroll {
	flex: 1;
	min-width: 0;
}

.full-role-list {
	display: flex;
	align-items: center;
	white-space: nowrap;
}

.full-role-chip {
	height: 44rpx;
	padding: 0 14rpx;
	margin-right: 12rpx;
	display: flex;
	align-items: center;
	flex-shrink: 0;
	border-radius: 10rpx;
	font-size: 22rpx;
	line-height: 1;
	box-sizing: border-box;
}

.full-role-chip text {
	margin-left: 5rpx;
	flex-shrink: 0;
	white-space: nowrap;
}

.full-member-link {
	flex-shrink: 0;
	font-size: 24rpx;
	color: #3370ff;
}

.full-role-chip text {
	margin-left: 5rpx;
}

.full-role-chip.service {
	background: #dff8ec;
	color: #059669;
}

.full-role-chip.patient {
	background: #fff4d6;
	color: #b45a0e;
}

.full-role-chip.assistant {
	background: #e9f1ff;
	color: #2563ff;
}

.full-role-chip.robot {
	background: #f3e8ff;
	color: #7c3aed;
}

.full-member-link {
	margin-left: 14rpx;
	font-size: 22rpx;
	font-weight: 600;
	color: #2563ff;
	flex-shrink: 0;
}

.full-message-scroll {
	flex: 1;
	min-height: 0;
	padding: 24rpx 24rpx 18rpx;
	box-sizing: border-box;
}

.full-chat-state {
	min-height: 420rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	color: #96a0b5;
}

.full-state-text {
	margin-top: 16rpx;
	font-size: 25rpx;
}

.full-msg-row {
	display: flex;
	align-items: flex-start;
	margin-bottom: 24rpx;
}

.full-msg-row.mine {
	justify-content: flex-end;
}

.full-msg-avatar,
.archive-hero-avatar,
.member-list-avatar {
	display: flex;
	align-items: center;
	justify-content: center;
	background: #eef4ff;
	overflow: hidden;
	flex-shrink: 0;
}

.full-msg-avatar {
	width: 70rpx;
	height: 70rpx;
	margin-right: 14rpx;
	border-radius: 22rpx;
}

.full-msg-avatar.mine {
	margin-right: 0;
	margin-left: 14rpx;
	background: #2f73ff;
}

.full-avatar-img {
	width: 100%;
	height: 100%;
}

.full-msg-content {
	max-width: 76%;
	min-width: 0;
}

.full-msg-row.mine .full-msg-content {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
}

.full-sender-row {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	margin-bottom: 8rpx;
}

.full-sender-row.mine {
	justify-content: flex-end;
}

.full-sender-name {
	font-size: 23rpx;
	font-weight: 600;
	color: #344054;
}

.full-sender-role {
	margin-left: 8rpx;
	padding: 2rpx 10rpx;
	border-radius: 999rpx;
	background: #eef4ff;
	color: #2563ff;
	font-size: 19rpx;
}

.full-sender-time,
.full-mine-meta {
	font-size: 20rpx;
	color: #a1aabc;
}

.full-sender-time {
	margin-left: 10rpx;
}

.full-bubble {
	padding: 18rpx 20rpx;
	border-radius: 8rpx 22rpx 22rpx 22rpx;
	background: #fff;
	box-shadow: 0 6rpx 18rpx rgba(28, 45, 85, 0.04);
	font-size: 27rpx;
	line-height: 1.55;
	color: #263247;
	word-break: break-word;
	box-sizing: border-box;
}

.full-msg-row.mine .full-bubble {
	border-radius: 22rpx 8rpx 22rpx 22rpx;
	background: #2f73ff;
	color: #fff;
}

.edited-mark {
	margin-left: 6rpx;
	font-size: 21rpx;
	color: #8a94a8;
}

.full-msg-row.mine .edited-mark {
	color: rgba(255, 255, 255, 0.82);
}

.full-bubble.fail {
	background: #fff1f0;
	color: #cf1322;
}

.full-bubble.image-bubble {
	padding: 0;
	background: transparent;
	box-shadow: none;
	overflow: hidden;
}

.full-msg-row.mine .full-bubble.image-bubble {
	background: transparent;
}

.chat-image-wrap {
	width: 320rpx;
	max-width: 100%;
	border-radius: 20rpx;
	overflow: hidden;
	background: #eef2f7;
}

.chat-message-image {
	display: block;
	width: 320rpx;
	height: 320rpx;
	max-width: 100%;
	background: #eef2f7;
}

.chat-image-empty {
	width: 320rpx;
	height: 220rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	color: #98a2b3;
	font-size: 22rpx;
	background: #f2f4f7;
}

.chat-image-empty text {
	margin-top: 12rpx;
}

.full-mine-meta {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	margin-top: 8rpx;
}

.edit-message-btn {
	display: flex;
	align-items: center;
	margin-left: 14rpx;
	font-size: 21rpx;
	color: #2563ff;
}

.edit-message-btn text {
	margin-left: 3rpx;
}

.full-chat-footer {
	flex-shrink: 0;
	position: relative;
	z-index: 2;
	min-height: 104rpx;
	padding: 16rpx 20rpx calc(18rpx + env(safe-area-inset-bottom));
	background: #fff;
	border-top: 1rpx solid #edf1f7;
	box-sizing: border-box;
}

.footer-inner {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.chat-plus-btn {
	/* width: 64rpx;
	height: 64rpx; */
	margin-right: 14rpx;
	border: 1rpx solid #d8dee8;
	border-radius: 50%;
	background: #ffffff;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	box-sizing: border-box;
}

.full-chat-input {
	flex: 1;
	min-width: 0;
	height: 72rpx;
	line-height: 72rpx;
	padding: 0 24rpx;
	/* margin: 0 12rpx; */
	background: #f3f6fb;
	border: 1rpx solid #e4e9f2;
	border-radius: 20rpx;
	font-size: 25rpx;
	color: #263247;
	box-sizing: border-box;
}

.send-btn {
	width: 72rpx;
	height: 72rpx;
	border-radius: 20rpx;
	background: #2563eb;
	color: #fff;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 32rpx;
}

.send-btn.disabled {
	background: #b8d3ff;
	box-shadow: none;
}

.edit-chat-popup {
	width: 640rpx;
	padding: 34rpx 30rpx 30rpx;
	background: #fff;
	border-radius: 24rpx;
	box-sizing: border-box;
}

.edit-chat-title {
	font-size: 32rpx;
	font-weight: 700;
	color: #172033;
	text-align: center;
}

.edit-original-box {
	margin-top: 28rpx;
	padding: 20rpx;
	background: #f5f7fb;
	border-radius: 16rpx;
}

.edit-original-label {
	display: block;
	margin-bottom: 10rpx;
	font-size: 22rpx;
	color: #8a94a8;
}

.edit-original-text {
	font-size: 26rpx;
	line-height: 1.5;
	color: #344054;
	word-break: break-word;
}

.edit-chat-textarea {
	width: 100%;
	height: 180rpx;
	margin-top: 22rpx;
	padding: 20rpx;
	background: #fff;
	border: 1rpx solid #dce3f0;
	border-radius: 16rpx;
	font-size: 26rpx;
	line-height: 1.5;
	color: #263247;
	box-sizing: border-box;
}

.edit-tip {
	margin-top: 16rpx;
	font-size: 21rpx;
	line-height: 1.5;
	color: #96a0b5;
}

.edit-actions {
	display: flex;
	margin-top: 28rpx;
}

.edit-action-btn {
	flex: 1;
	margin: 0 8rpx;
}

.archive-popup,
.member-popup {
	width: 100vw;
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #f5f7fb;
	overflow: hidden;
}

.side-popup-header {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: calc(22rpx + env(safe-area-inset-top)) 24rpx 20rpx;
	background: #fff;
	border-bottom: 1rpx solid #edf1f7;
}

.side-title-wrap {
	display: flex;
	align-items: center;
	min-width: 0;
}

.side-title-icon {
	width: 56rpx;
	height: 56rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 14rpx;
	border-radius: 18rpx;
}

.side-title-icon.blue {
	background: #eef4ff;
}

.side-popup-title {
	font-size: 30rpx;
	font-weight: 700;
	color: #172033;
}

.side-close {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.side-body-scroll {
	flex: 1 1 0;
	height: 0;
	min-height: 0;
	overflow: hidden;
	-webkit-overflow-scrolling: touch;
	padding: 22rpx 24rpx;
	box-sizing: border-box;
}

.archive-hero-card,
.archive-card,
.member-list-card {
	background: #fff;
	border-radius: 24rpx;
	box-shadow: 0 8rpx 24rpx rgba(28, 45, 85, 0.04);
	box-sizing: border-box;
}

.archive-hero-card {
	display: flex;
	align-items: center;
	padding: 28rpx;
}

.archive-hero-avatar {
	width: 96rpx;
	height: 96rpx;
	margin-right: 22rpx;
	border-radius: 28rpx;
}

.archive-hero-info {
	flex: 1;
	min-width: 0;
}

.archive-name-row,
.archive-sub-row,
.member-list-title-row {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
}

.archive-name {
	margin-right: 14rpx;
	font-size: 34rpx;
	font-weight: 700;
	color: #182338;
}

.archive-gender-age {
	font-size: 25rpx;
	color: #677085;
}

.archive-sub-row {
	margin-top: 12rpx;
	justify-content: space-between;
	font-size: 24rpx;
	color: #677085;
}

.archive-card {
	margin-top: 20rpx;
	padding: 26rpx;
}

.archive-card-title {
	margin-bottom: 20rpx;
	font-size: 29rpx;
	font-weight: 700;
	color: #182338;
}

.archive-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 18rpx 0;
}

.archive-field {
	width: 50%;
	display: flex;
	flex-direction: column;
	padding-right: 16rpx;
	box-sizing: border-box;
}

.archive-label {
	margin-bottom: 8rpx;
	font-size: 22rpx;
	color: #96a0b5;
}

.archive-value {
	font-size: 26rpx;
	line-height: 1.45;
	color: #344054;
	word-break: break-all;
	margin-left: 12rpx;
}

.archive-value.strong {
	color: #2563ff;
	font-weight: 600;
}

.diagnosis-row {
	padding: 18rpx 0;
	border-top: 1rpx solid #f0f2f7;
}

.diagnosis-row .archive-value {
	margin-top: 8rpx;
}

.archive-empty-note {
	margin-top: 12rpx;
	padding: 14rpx 16rpx;
	display: flex;
	align-items: center;
	background: #f8fafc;
	border: 1rpx solid #eef1f6;
	border-radius: 12rpx;
	color: #98a2b3;
	font-size: 21rpx;
	line-height: 30rpx;
}

.archive-empty-note text {
	margin-left: 8rpx;
}

.archive-footer {
	flex-shrink: 0;
	padding: 16rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
	background: #fff;
	border-top: 1rpx solid #edf1f7;
}

.member-desc {
	flex-shrink: 0;
	padding: 18rpx 24rpx 0;
	font-size: 23rpx;
	line-height: 1.5;
	color: #96a0b5;
}

.member-body {
	padding-top: 18rpx;
}

.member-list-card {
	display: flex;
	align-items: center;
	padding: 24rpx;
	margin-bottom: 18rpx;
}

.member-list-avatar {
	width: 82rpx;
	height: 82rpx;
	margin-right: 18rpx;
	border-radius: 24rpx;
}

.member-list-info {
	flex: 1;
	min-width: 0;
}

.member-list-name {
	margin-right: 10rpx;
	font-size: 28rpx;
	font-weight: 700;
	color: #182338;
}

.member-list-role {
	padding: 3rpx 12rpx;
	border-radius: 999rpx;
	background: #eef4ff;
	color: #2563ff;
	font-size: 20rpx;
}

.member-list-remark {
	display: block;
	margin-top: 10rpx;
	font-size: 23rpx;
	color: #8b95a9;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.edited-row {
	display: flex;
	align-items: center;
	margin-top: 6rpx;
}

.view-origin-btn {
	font-size: 21rpx;
	margin-left: 12rpx;
	color: #2563ff;
}

.full-msg-row.mine .view-origin-btn {
	color: rgba(255, 255, 255, 0.85);
}

.edit-record-popup {
	width: 620rpx;
	padding: 34rpx 30rpx 30rpx;
	background: #fff;
	border-radius: 24rpx;
	box-sizing: border-box;
}

.record-header {
	display: flex;
	align-items: center;
	gap: 10rpx;
	margin-bottom: 24rpx;
	font-size: 32rpx;
	font-weight: 700;
	color: #172033;
}

.record-item {
	margin-bottom: 20rpx;
	padding: 20rpx 20rpx 0 20rpx;
	border-radius: 10rpx;
}

.origin-item {
	background-color: #f9fafb;
}

.current-item {
	background-color: #f3f8fe;

}

.record-label {
	display: block;
	font-size: 24rpx;
	color: #364153;
	margin-bottom: 8rpx;
}

.record-value {
	display: block;
	font-size: 24rpx;
	color: #909399;
	margin-bottom: 8rpx;
}

.record-text {
	padding: 20rpx 20rpx 20rpx 0;

	font-weight: bold;
	font-size: 26rpx;
	line-height: 1.5;
	word-break: break-word;
}

.record-text.blue {
	color: #294491;
}

.record-info {
	margin-top: 10rpx;
	padding-top: 16rpx;
	border-top: 1rpx solid #eee;
	font-size: 24rpx;
	line-height: 1.6;
	color: #444;

}

.record-row {
	display: flex;
	justify-content: flex-start;
	align-items: center;
}

.audit-status {
	display: block;
	margin-top: 6rpx;
}

.green {
	color: #009b5b;
	font-weight: 600;
}

.record-actions {
	margin-top: 28rpx;
}

.edited-row {
	border-top: 1px solid #ddd;
	padding-top: 14rpx;
	margin-top: 14rpx;
	display: flex;
	justify-content: space-between;
}

/* .content-row{
	padding-bottom: 20rpx;
} */
.self-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.55);
	z-index: 10129;
	/* 比弹窗zIndex小1 */
}

/* ===== @ 提醒（医生端高亮 + 客服端选择） ===== */
.full-msg-row.is-mention .full-bubble.mention-bubble {
	border: 2rpx solid rgba(245, 63, 63, 0.55);
	background: #fff3f2;
	box-shadow: 0 8rpx 22rpx rgba(245, 63, 63, 0.12);
}

.full-mention-badge {
	margin-left: 8rpx;
	padding: 2rpx 12rpx;
	border-radius: 999rpx;
	background: #f53f3f;
	color: #fff;
	font-size: 19rpx;
	line-height: 1.5;
}

.mention-tip {
	margin-bottom: 10rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #f53f3f;
}

.mention-bar {
	display: flex;
	align-items: center;
	padding: 10rpx 4rpx 0;
}

.mention-entry {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	padding: 8rpx 18rpx;
	border-radius: 999rpx;
	background: #fff1f0;
}

.mention-entry-text {
	margin-left: 6rpx;
	font-size: 23rpx;
	color: #f53f3f;
}

.mention-at-symbol {
	font-size: 26rpx;
	font-weight: 700;
	color: #f53f3f;
	line-height: 1;
}

.mention-selected-scroll {
	flex: 1;
	min-width: 0;
	margin-left: 12rpx;
	white-space: nowrap;
}

.mention-selected-list {
	display: inline-flex;
	align-items: center;
}

.mention-selected-chip {
	display: inline-flex;
	align-items: center;
	margin-right: 10rpx;
	padding: 6rpx 14rpx;
	border-radius: 999rpx;
	background: #fff1f0;
	font-size: 22rpx;
	color: #f53f3f;
}

.mention-picker {
	background: #fff;
	border-radius: 24rpx 24rpx 0 0;
	max-height: 70vh;
	display: flex;
	flex-direction: column;
}

.mention-picker-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 28rpx 30rpx 16rpx;
}

.mention-picker-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #1f2937;
}

.mention-picker-body {
	max-height: 46vh;
	padding: 0 30rpx;
	box-sizing: border-box;
}

.mention-picker-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 14rpx;
	padding: 60rpx 0;
	font-size: 25rpx;
	color: #8a94a8;
}

.mention-doctor-card {
	display: flex;
	align-items: center;
	padding: 22rpx 18rpx;
	margin-bottom: 16rpx;
	border-radius: 18rpx;
	background: #f7f9fc;
	border: 2rpx solid transparent;
}

.mention-doctor-card.selected {
	background: #fff1f0;
	border-color: rgba(245, 63, 63, 0.45);
}

.mention-doctor-avatar {
	width: 72rpx;
	height: 72rpx;
	border-radius: 50%;
	background: #eef4ff;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.mention-doctor-info {
	flex: 1;
	min-width: 0;
	margin-left: 18rpx;
	display: flex;
	flex-direction: column;
}

.mention-doctor-name {
	font-size: 27rpx;
	font-weight: 600;
	color: #1f2937;
}

.mention-doctor-dept {
	margin-top: 4rpx;
	font-size: 22rpx;
	color: #8a94a8;
}

.mention-picker-footer {
	display: flex;
	gap: 20rpx;
	padding: 20rpx 30rpx 36rpx;
}

.mention-picker-btn {
	flex: 1;
}

.template-panel {
	margin: 16rpx;
	background-color: #edf9f0;
	border-radius: 12rpx;
	overflow: auto;
	position: absolute;
	right: 0;
	bottom: 104rpx;
	left: 0;
	border: 2rpx solid #b8f0d2;
}

.panel-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20rpx 24rpx;
}

.title {
	font-size: 26rpx;
	font-weight: 500;
	color: #222;
}

.header-right {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.save-btn {
	font-size: 20rpx;
	/* padding: 8rpx 16rpx; */
	background: #36b37e;
	color: #fff;
	/* border-radius: 8rpx; */
	margin: 0;
}

.close-icon {
	font-size: 36rpx;
	color: #666;
	line-height: 1;
}

.template-scroll {
	height: 320rpx;
	box-sizing: border-box;
	padding: 0 24rpx 20rpx;
}

.template-item {
	padding: 16rpx 0;
	font-size: 24rpx;
	color: #333;
	/* border-bottom: 1rpx solid #dcefe2; */
	background: #fff;
	border-radius: 20rpx;
	margin-bottom: 20rpx;
	padding: 10rpx 20rpx
}

.template-item:last-child {
	margin-bottom: 0;

}

.chat-template-btn {
	height: 68rpx;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	padding: 0 20rpx;
	background-color: #edfcf4;
	border: 2rpx solid #b8f0d2;
	border-radius: 20rpx;
}

.book-icon {
	width: 30rpx;
	height: 30rpx;
}

.chat-template-btn .btn-text {
	margin-left: 8rpx;
	color: #229c62;
	font-size: 26rpx;
}
</style>
