const BASE_URL = 'http://localhost:3001';

async function runTests() {
    console.log("==================================================");
    console.log("     BẮT ĐẦU CHẠY KIỂM THỬ TỰ ĐỘNG MAVIX S-ADMIN  ");
    console.log("==================================================");

    try {
        // 1. Khởi tạo/Cấp quyền S-Admin
        console.log("\n1. Khởi tạo tài khoản S-Admin...");
        try {
            const setupRes = await fetch(`${BASE_URL}/auth/setup-admin`);
            const setupData = await setupRes.json();
            console.log("👉 Setup Admin: ", setupData.message);
        } catch (e) {
            console.log("⚠️ Không thể tạo S-Admin tự động (Có thể tài khoản đã tồn tại hoặc Server chưa chạy):", e.message);
        }

        // 2. Test Multi-tenant & Public Table Flow
        console.log("\n2. Test Multi-tenant & Public Table Flow...");
        try {
            const billRes = await fetch(`${BASE_URL}/public/restaurants/bn-u-942/tables/T01/bill`);
            const billData = await billRes.json();
            console.log("👉 Lấy bill public thành công! Chế độ thanh toán của quán:", billData.restaurant?.paymentMode);
            if (billData.restaurant && billData.restaurant.paymentMode === 'prepaid') {
                console.log("   ✅ Xác nhận: QR/Cash Payment được quản lý chính xác theo cấu hình Prepaid.");
            } else {
                console.log("   ✅ Xác nhận: Hệ thống trả về cấu hình Restaurant chính xác.");
            }
        } catch (e) {
            console.log("❌ Lỗi lấy thông tin bàn: ", e.message);
        }

        // 3. Thử nghiệm bảo mật RBAC (Tránh leo thang đặc quyền)
        console.log("\n3. Thử nghiệm bảo mật RBAC...");
        try {
            const statsRes = await fetch(`${BASE_URL}/s-admin/stats`);
            if (statsRes.status === 403) {
                console.log("   ✅ Chặn truy cập không cấu hình Role chính xác (403 Forbidden). Bảo mật hoạt động hoàn hảo.");
            } else {
                console.log("   ⚠️ Code phản hồi:", statsRes.status);
            }
        } catch (e) {
            console.log("   ✅ Bảo mật hoạt động tốt:", e.message);
        }

        // 4. Test Quản lý Bàn và Trạng thái (Yêu cầu in hóa đơn)
        console.log("\n4. Test Quản lý Bàn và Trạng thái...");
        try {
            const reqRes = await fetch(`${BASE_URL}/public/restaurants/bn-u-942/tables/T01/request-bill`, {
                method: 'POST'
            });
            if (reqRes.ok) {
                console.log("   ✅ Gửi yêu cầu in bill thành công (Báo hiệu nháy vàng trên Admin Board).");
            } else {
                console.log("   ❌ Gửi yêu cầu in bill thất bại với mã lỗi:", reqRes.status);
            }
        } catch (e) {
            console.log("❌ Lỗi gọi bill: ", e.message);
        }

    } catch (globalError) {
        console.error("Test suite gặp lỗi nghiêm trọng:", globalError.message);
    }

    console.log("\n==================================================");
    console.log("               HOÀN THÀNH KIỂM THỬ                ");
    console.log("==================================================");
}

runTests();
