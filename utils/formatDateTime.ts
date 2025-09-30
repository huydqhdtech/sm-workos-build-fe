export const formatDateTime = (date?: Date | string) => {
  if (!date) return "No due date"
  if (date instanceof Date) {
    return date.toLocaleDateString("vi-VN")
  }
  return new Date(date).toLocaleDateString("vi-VN")
}