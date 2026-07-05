const request = require("supertest");
const { createApp } = require("../src/app");
const { createFakeContainer, login } = require("./helpers/fakeContainer");

describe("UC005 - Lập và thanh toán hóa đơn", () => {
    test("lập hóa đơn tính đúng tổng tiền", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const api = request(app);
        const qlToken = await login(api, "QL01");

        const response = await api
            .post("/api/hoa-don")
            .set("Authorization", `Bearer ${qlToken}`)
            .send({
                maPhong: "A101",
                mssv: "20230001",
                ky: "2026-07",
                tienPhong: 700000,
                chiSoDienCu: 10,
                chiSoDienMoi: 15,
                donGiaDien: 3500,
                chiSoNuocCu: 20,
                chiSoNuocMoi: 23,
                donGiaNuoc: 8000,
                phiDichVu: 50000,
            });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            maHD: 1,
            tongTien: 791500,
            trangThaiTT: "CHUA_TT",
        });
    });

    test("callback SUCCESS chuyển DA_TT và lặp callback không xử lý lại", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const api = request(app);
        const qlToken = await login(api, "QL01");
        const svToken = await login(api, "20230001");

        await api
            .post("/api/hoa-don")
            .set("Authorization", `Bearer ${qlToken}`)
            .send({
                maPhong: "A101",
                mssv: "20230001",
                ky: "2026-07",
                tienPhong: 700000,
                chiSoDienCu: 10,
                chiSoDienMoi: 15,
                donGiaDien: 3500,
                chiSoNuocCu: 20,
                chiSoNuocMoi: 23,
                donGiaNuoc: 8000,
                phiDichVu: 50000,
            });

        const init = await api
            .post("/api/thanh-toan/1")
            .set("Authorization", `Bearer ${svToken}`)
            .send();
        const payUrl = new URL(init.body.payUrl);
        const body = {
            maHD: 1,
            ketQua: "SUCCESS",
            maGiaoDich: init.body.maGiaoDich,
            chuKy:
                payUrl.searchParams.get("chuKySuccess") ||
                payUrl.searchParams.get("chuKy"),
        };

        const first = await api.post("/api/thanh-toan/callback").send(body);
        const second = await api.post("/api/thanh-toan/callback").send(body);

        expect(first.status).toBe(200);
        expect(first.body.trangThaiTT).toBe("DA_TT");
        expect(second.status).toBe(200);
        expect(second.body.trangThaiTT).toBe("DA_TT");
        expect(container.state.payments).toHaveLength(1);
    });

    test("chữ ký sai nhận 400", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const response = await request(app)
            .post("/api/thanh-toan/callback")
            .send({
                maHD: 1,
                ketQua: "SUCCESS",
                maGiaoDich: "GD-SAI",
                chuKy: "sai",
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Chữ ký thanh toán không hợp lệ");
    });
});
