const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");
const { config } = require("../src/config");

async function seed() {
    const connection = await mysql.createConnection({
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        database: config.db.database,
    });

    const passwordHash = await bcrypt.hash("123456", 10);

    try {
        await connection.beginTransaction();
        await connection.execute("DELETE FROM THANHTOAN");
        await connection.execute("DELETE FROM HOADON");
        await connection.execute("DELETE FROM PHAN_PHONG");
        await connection.execute("DELETE FROM DON_DANGKY");
        await connection.execute("DELETE FROM PHONG");
        await connection.execute("DELETE FROM QUANLY");
        await connection.execute("DELETE FROM SINHVIEN");

        const managers = [
            ["QL01", "Nguyễn Văn Quản", "ql01@ktx.local", passwordHash],
            ["QL02", "Trần Thị Lý", "ql02@ktx.local", passwordHash],
        ];
        for (const manager of managers) {
            await connection.execute(
                "INSERT INTO QUANLY (maQL, hoTen, email, matKhau) VALUES (?, ?, ?, ?)",
                manager,
            );
        }

        const students = [
            [
                "20230001",
                "Lê Minh An",
                "an@sv.local",
                "NAM",
                "0901000001",
                false,
                passwordHash,
            ],
            [
                "20230002",
                "Phạm Ngọc Bình",
                "binh@sv.local",
                "NU",
                "0901000002",
                false,
                passwordHash,
            ],
            [
                "20230003",
                "Hoàng Đức Cường",
                "cuong@sv.local",
                "NAM",
                "0901000003",
                true,
                passwordHash,
            ],
            [
                "20230004",
                "Vũ Thu Dung",
                "dung@sv.local",
                "NU",
                "0901000004",
                false,
                passwordHash,
            ],
        ];
        for (const student of students) {
            await connection.execute(
                "INSERT INTO SINHVIEN (mssv, hoTen, email, gioiTinh, soDienThoai, noKyLuat, matKhau) VALUES (?, ?, ?, ?, ?, ?, ?)",
                student,
            );
        }

        const rooms = [
            ["A101", "A - Khu nam", "P4", 4, 1, 700000, "HOAT_DONG"],
            ["A102", "A - Khu nam", "P4", 4, 4, 700000, "HOAT_DONG"],
            ["A201", "A - Khu nam", "P6", 6, 2, 550000, "HOAT_DONG"],
            ["B101", "B - Khu nu", "P4", 4, 0, 720000, "HOAT_DONG"],
            ["B201", "B - Khu nu", "P6", 6, 5, 560000, "HOAT_DONG"],
            ["C101", "C - Bao tri", "P8", 8, 0, 450000, "BAO_TRI"],
        ];
        for (const room of rooms) {
            await connection.execute(
                "INSERT INTO PHONG (maPhong, khuNha, loaiPhong, sucChua, soSVHienTai, donGia, trangThai) VALUES (?, ?, ?, ?, ?, ?, ?)",
                room,
            );
        }

        await connection.commit();
        console.log("Da nap du lieu mau. Mat khau tat ca tai khoan: 123456");
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        await connection.end();
    }
}

if (require.main === module) {
    seed().catch((error) => {
        console.error(error);
        process.exit(1);
    });
}

module.exports = seed;
