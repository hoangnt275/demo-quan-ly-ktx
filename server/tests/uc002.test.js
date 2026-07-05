const request = require("supertest");
const { createApp } = require("../src/app");
const { createFakeContainer, login } = require("./helpers/fakeContainer");

describe("UC002 - Xếp phòng", () => {
    test("xếp phòng thành công cập nhật 3 bảng", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const api = request(app);
        const svToken = await login(api, "20230001");
        const qlToken = await login(api, "QL01");

        await api
            .post("/api/dang-ky")
            .set("Authorization", `Bearer ${svToken}`)
            .send({ maPhong: "A101" });
        const response = await api
            .post("/api/xep-phong")
            .set("Authorization", `Bearer ${qlToken}`)
            .send({ maDon: 1, maPhong: "A101" });

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            maDon: 1,
            maPhong: "A101",
            trangThai: "DA_XEP",
        });
        expect(
            container.state.rooms.find((room) => room.maPhong === "A101")
                .soSVHienTai,
        ).toBe(2);
        expect(container.state.applications[0].trangThai).toBe("DA_XEP");
        expect(container.state.assignments).toHaveLength(1);
    });

    test("phòng đầy rollback toàn bộ dữ liệu", async () => {
        const container = createFakeContainer();
        const app = createApp(container);
        const api = request(app);
        const svToken = await login(api, "20230002");
        const qlToken = await login(api, "QL01");

        await api
            .post("/api/dang-ky")
            .set("Authorization", `Bearer ${svToken}`)
            .send({ maPhong: "B101" });
        const beforeRoom = container.state.rooms.find(
            (room) => room.maPhong === "A102",
        ).soSVHienTai;

        const response = await api
            .post("/api/xep-phong")
            .set("Authorization", `Bearer ${qlToken}`)
            .send({ maDon: 1, maPhong: "A102" });

        expect(response.status).toBe(409);
        expect(
            container.state.rooms.find((room) => room.maPhong === "A102")
                .soSVHienTai,
        ).toBe(beforeRoom);
        expect(container.state.applications[0].trangThai).toBe("CHO_DUYET");
        expect(container.state.assignments).toHaveLength(0);
    });
});
