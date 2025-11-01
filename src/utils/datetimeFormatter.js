function formatISOToFullDateTime(isoString, utc = false,more=true) {
  const date = new Date(isoString);
  
  // 验证日期有效性
  if (isNaN(date.getTime())) {
    throw new Error(`无效的ISO 8601格式: ${isoString}`);
  }
  
  // 获取日期时间组件
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  const month = (utc ? date.getUTCMonth() : date.getMonth()) + 1; // 月份从0开始
  const day = utc ? date.getUTCDate() : date.getDate();
  const hours = utc ? date.getUTCHours() : date.getHours();
  const minutes = utc ? date.getUTCMinutes() : date.getMinutes();
  const seconds = utc ? date.getUTCSeconds() : date.getSeconds();
  
  // 将单数转换为两位数格式
  const pad = n => String(n).padStart(2, '0');
  if (more)return `${year}-${pad(month)}-${pad(day)} ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  else return `${year}-${pad(month)}-${pad(day)}`;
}
export default {
    formatISOToFullDateTime
}