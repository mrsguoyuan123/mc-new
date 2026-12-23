<script>
export default {
  globalData: {
    // 专门放健康卡片临时缓存
  },
	onLaunch() {
	this.$store.dispatch('initSystemInfo')
	}


}
</script>


<style lang="scss">
/* uview2样式放最前面 */
@import "@/uni_modules/uview-ui/index.scss";
@import "@/static/css/index.css";
@import "@/static/css/iconfont.css";
</style>
