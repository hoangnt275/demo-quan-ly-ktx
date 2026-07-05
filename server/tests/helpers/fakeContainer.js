const bcrypt = require("bcryptjs");
const AuthService = require("../../src/services/authService");
const DangKyService = require("../../src/services/dangKyService");
const XepPhongService = require("../../src/services/xepPhongService");
const HoaDonService = require("../../src/services/hoaDonService");
const ThanhToanService = require("../../src/services/thanhToanService");
const paymentGateway = require("../../src/services/paymentGateway");

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function createInitialState() {
    const passwordHash = bcrypt.hashSync("123456", 4);
    return {
        students: [
            {
                mssv: "20230001",
                hoTen: "Lê Minh An",
                email: "an@sv.local",
                gioiTinh: "NAM",
                soDienThoai: "0901000001",
                noKyLuat: false,
                matKhau: passwordHash,
            },
            {
                mssv: "20230002",
                hoTen: "Phạm Ngọc Bình",
                email: "binh@sv.local",
                gioiTinh: "NU",
                soDienThoai: "0901000002",
                noKyLuat: false,
                matKhau: passwordHash,
            },
            {
                mssv: "20230003",
                hoTen: "Hoàng Đức Cường",
                email: "cuong@sv.local",
                gioiTinh: "NAM",
                soDienThoai: "0901000003",
                noKyLuat: true,
                matKhau: passwordHash,
            },
            {
                mssv: "20230004",
                hoTen: "Vũ Thu Dung",
                email: "dung@sv.local",
                gioiTinh: "NU",
                soDienThoai: "0901000004",
                noKyLuat: false,
                matKhau: passwordHash,
            },
        ],
        managers: [
            {
                maQL: "QL01",
                hoTen: "Nguyễn Văn Quản",
                email: "ql01@ktx.local",
                matKhau: passwordHash,
            },
            {
                maQL: "QL02",
                hoTen: "Trần Thị Lý",
                email: "ql02@ktx.local",
                matKhau: passwordHash,
            },
        ],
        rooms: [
            {
                maPhong: "A101",
                khuNha: "A - Khu nam",
                loaiPhong: "P4",
                sucChua: 4,
                soSVHienTai: 1,
                donGia: 700000,
                trangThai: "HOAT_DONG",
            },
            {
                maPhong: "A102",
                khuNha: "A - Khu nam",
                loaiPhong: "P4",
                sucChua: 4,
                soSVHienTai: 4,
                donGia: 700000,
                trangThai: "HOAT_DONG",
            },
            {
                maPhong: "A201",
                khuNha: "A - Khu nam",
                loaiPhong: "P6",
                sucChua: 6,
                soSVHienTai: 2,
                donGia: 550000,
                trangThai: "HOAT_DONG",
            },
            {
                maPhong: "B101",
                khuNha: "B - Khu nu",
                loaiPhong: "P4",
                sucChua: 4,
                soSVHienTai: 0,
                donGia: 720000,
                trangThai: "HOAT_DONG",
            },
            {
                maPhong: "B201",
                khuNha: "B - Khu nu",
                loaiPhong: "P6",
                sucChua: 6,
                soSVHienTai: 5,
                donGia: 560000,
                trangThai: "HOAT_DONG",
            },
            {
                maPhong: "C101",
                khuNha: "C - Bao tri",
                loaiPhong: "P8",
                sucChua: 8,
                soSVHienTai: 0,
                donGia: 450000,
                trangThai: "BAO_TRI",
            },
        ],
        applications: [],
        assignments: [],
        invoices: [],
        payments: [],
        nextApplicationId: 1,
        nextInvoiceId: 1,
        nextPaymentId: 1,
    };
}

function createRepositories(state) {
    return {
        sinhVienRepository: {
            findById: async (mssv) =>
                state.students.find((student) => student.mssv === mssv) || null,
        },
        quanLyRepository: {
            findById: async (maQL) =>
                state.managers.find((manager) => manager.maQL === maQL) || null,
        },
        phongRepository: {
            findAvailable: async (filters = {}) =>
                state.rooms
                    .filter(
                        (room) =>
                            room.trangThai === "HOAT_DONG" &&
                            room.soSVHienTai < room.sucChua,
                    )
                    .filter(
                        (room) =>
                            !filters.khuNha ||
                            room.khuNha.includes(filters.khuNha),
                    )
                    .filter(
                        (room) =>
                            !filters.loaiPhong ||
                            room.loaiPhong === filters.loaiPhong,
                    )
                    .sort(
                        (a, b) =>
                            a.donGia - b.donGia ||
                            a.maPhong.localeCompare(b.maPhong),
                    ),
            findById: async (maPhong) =>
                state.rooms.find((room) => room.maPhong === maPhong) || null,
            lockById: async (maPhong) =>
                state.rooms.find((room) => room.maPhong === maPhong) || null,
            incrementOccupancy: async (maPhong) => {
                const room = state.rooms.find(
                    (item) => item.maPhong === maPhong,
                );
                room.soSVHienTai += 1;
            },
        },
        donDangKyRepository: {
            findPendingByStudent: async (mssv) =>
                state.applications.find(
                    (app) => app.mssv === mssv && app.trangThai === "CHO_DUYET",
                ) || null,
            create: async ({ mssv, maPhong, nguyenVong }) => {
                const maDon = state.nextApplicationId++;
                state.applications.push({
                    maDon,
                    mssv,
                    maPhong,
                    nguyenVong,
                    trangThai: "CHO_DUYET",
                    ngayTao: new Date().toISOString(),
                });
                return maDon;
            },
            findByStudent: async (mssv) =>
                state.applications.filter((app) => app.mssv === mssv),
            findByStatus: async (trangThai = "CHO_DUYET") =>
                state.applications.filter((app) => app.trangThai === trangThai),
            findDetailById: async (maDon) =>
                state.applications.find((app) => app.maDon === Number(maDon)) ||
                null,
            findById: async (maDon) =>
                state.applications.find((app) => app.maDon === Number(maDon)) ||
                null,
            updateStatus: async (maDon, trangThai) => {
                const app = state.applications.find(
                    (item) => item.maDon === Number(maDon),
                );
                app.trangThai = trangThai;
            },
        },
        phanPhongRepository: {
            create: async ({ mssv, maPhong, maQL }) => {
                const id = state.assignments.length + 1;
                state.assignments.push({
                    id,
                    mssv,
                    maPhong,
                    maQL,
                    trangThai: "DANG_O",
                });
                return id;
            },
        },
        hoaDonRepository: {
            create: async (data) => {
                const maHD = state.nextInvoiceId++;
                state.invoices.push({ maHD, ...data, trangThaiTT: "CHUA_TT" });
                return maHD;
            },
            findUnpaidByStudent: async (mssv) =>
                state.invoices.filter(
                    (invoice) =>
                        invoice.mssv === mssv &&
                        ["CHUA_TT", "DANG_XU_LY", "QUA_HAN"].includes(
                            invoice.trangThaiTT,
                        ),
                ),
            findById: async (maHD) =>
                state.invoices.find(
                    (invoice) => invoice.maHD === Number(maHD),
                ) || null,
            findByIdForUpdate: async (maHD) =>
                state.invoices.find(
                    (invoice) => invoice.maHD === Number(maHD),
                ) || null,
            updatePaymentStatus: async (maHD, trangThaiTT) => {
                const invoice = state.invoices.find(
                    (item) => item.maHD === Number(maHD),
                );
                invoice.trangThaiTT = trangThaiTT;
            },
            findPaymentByTransaction: async (maGiaoDich) =>
                state.payments.find(
                    (payment) => payment.maGiaoDich === maGiaoDich,
                ) || null,
            createPayment: async ({ maHD, soTien, ketQua, maGiaoDich }) => {
                const id = state.nextPaymentId++;
                state.payments.push({
                    id,
                    maHD: Number(maHD),
                    soTien,
                    ketQua,
                    maGiaoDich,
                });
                return id;
            },
        },
    };
}

function createFakeContainer(options = {}) {
    const state = createInitialState();
    const repositories = createRepositories(state);
    const unitOfWork = {
        run: async (work) => {
            const snapshot = clone(state);
            try {
                return await work(repositories);
            } catch (error) {
                Object.assign(state, snapshot);
                throw error;
            }
        },
    };

    return {
        state,
        ...repositories,
        unitOfWork,
        authService: new AuthService(repositories),
        dangKyService: new DangKyService({
            ...repositories,
            isRegistrationOpenFn: options.isRegistrationOpenFn,
        }),
        xepPhongService: new XepPhongService({ unitOfWork }),
        hoaDonService: new HoaDonService(repositories),
        thanhToanService: new ThanhToanService({ unitOfWork, paymentGateway }),
    };
}

async function login(request, taiKhoan, matKhau = "123456") {
    const response = await request
        .post("/api/auth/login")
        .send({ taiKhoan, matKhau });
    return response.body.token;
}

module.exports = { createFakeContainer, login };
