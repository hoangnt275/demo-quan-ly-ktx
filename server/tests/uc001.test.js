const request = require("supertest");
const { createApp } = require("../src/app");
const { createFakeContainer, login } = require("./helpers/fakeContainer");

describe("UC001 - Đăng ký ký túc xá", () => {
    test("đăng ký thành công tạo đơn CHO_DUYET", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const token = await login(request(app), "20230001");

        const response = await request(app)
            .post("/api/dang-ky")
            .set("Authorization", `Bearer ${token}`)
            .send({ maPhong: "A101", nguyenVong: "Gần khu tự học" });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            maDon: 1,
            trangThai: "CHO_DUYET",
        });
    });

    test("sinh viên đang bị treo nhận 403", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const token = await login(request(app), "20230003");

        const response = await request(app)
            .post("/api/dang-ky")
            .set("Authorization", `Bearer ${token}`)
            .send({ maPhong: "A101" });

        expect(response.status).toBe(403);
        expect(response.body.message).toBe(
            "Sinh viên đang bị treo do vi phạm kỷ luật",
        );
    });

    test("phòng đầy nhận 409", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const token = await login(request(app), "20230001");

        const response = await request(app)
            .post("/api/dang-ky")
            .set("Authorization", `Bearer ${token}`)
            .send({ maPhong: "A102" });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe(
            "Đã hết chỗ ở, vui lòng chọn phòng khác",
        );
    });

    test("ngoài hạn đăng ký nhận 409", async () => {
        const container = createFakeContainer({
            isRegistrationOpenFn: () => false,
        });
        const app = createApp(container);
        const token = await login(request(app), "20230001");

        const response = await request(app)
            .post("/api/dang-ky")
            .set("Authorization", `Bearer ${token}`)
            .send({ maPhong: "A101" });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe("Cổng đăng ký hiện đang đóng");
    });
});
