/**
 * 空值统一占位：null / undefined / '' 显示 '-'
 * @param {*} value 任意展示值
 * @param {string} placeholder 占位符，默认 '-'
 * @returns {string|*}
 */
export function formatEmpty(value, placeholder = '-') {
	return value === null || value === undefined || value === '' ? placeholder : value
}