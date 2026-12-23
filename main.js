import Vue from 'vue'
import App from './App'
import uView from '@/uni_modules/uview-ui'
// import request from '@/api/request.js'
import store from '@/store'
import { safeJump } from '@/common/router.js'
import { backOrGoHome, clearLoginSession, goToRoleHome } from '@/common/roleHome.js'
Vue.prototype.$store = store
// Vue.prototype.$api = request
Vue.prototype.$safeJump = safeJump
Vue.prototype.$backOrGoHome = backOrGoHome
Vue.prototype.$goToRoleHome = goToRoleHome
Vue.prototype.$clearLoginSession = clearLoginSession
Vue.use(uView)

Vue.config.productionTip = false
App.mpType = 'app'

const app = new Vue({
	store,
    ...App
})
app.$mount()
