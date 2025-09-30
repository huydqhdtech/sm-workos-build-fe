# Hướng dẫn Deploy lên Vercel - Tóm tắt

## Các bước thực hiện:

### 1. Đăng nhập Vercel
- Truy cập [vercel.com](https://vercel.com)
- Đăng nhập bằng tài khoản GitHub

### 2. Kết nối Repository
- Chọn "New Project"
- Kết nối với repository `username/sm-workos`

### 3. Cấu hình dự án
- Framework: Next.js (tự động phát hiện)
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

### 4. Thiết lập Environment Variables
Vào **Settings > Environment Variables**, thêm các biến cần thiết:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**Cách thêm:**
- **Thủ công**: Nhập từng Key/Value, chọn "All Environments"
- **Import file**: Upload file `.env` từ máy local

### 5. Deploy
- Nhấn "Deploy" để bắt đầu build
- Vào tab **Deployments** để theo dõi tiến trình build
- Deployment tự động sau mỗi lần push code

### 6. Kiểm tra
- ✅ Build thành công
- ✅ Environment variables đã được thiết lập
- ✅ Ứng dụng chạy ổn định

**Lưu ý**: Mỗi khi thay đổi environment variables, cần deployment mới để có hiệu lực.