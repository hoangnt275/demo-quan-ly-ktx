const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { config } = require("../src/config");

async function migrate() {
    const sql = fs.readFileSync(
        path.join(__dirname, "../../db/schema.sql"),
        "utf8",
    );
    const connection = await mysql.createConnection({
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        multipleStatements: true,
    });

    try {
        await connection.query(sql);
        console.log("Da chay db/schema.sql thanh cong");
    } finally {
        await connection.end();
    }
}

if (require.main === module) {
    migrate().catch((error) => {
        console.error(error);
        process.exit(1);
    });
}

module.exports = migrate;
