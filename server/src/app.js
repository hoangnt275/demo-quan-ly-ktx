const express = require("express");
const cors = require("cors");
const defaultContainer = require("./container");
const createRoutes = require("./routes");
const errorHandler = require("./middlewares/errorHandler");

function createApp(container = defaultContainer) {
    const app = express();
    app.locals.container = container;

    app.use(cors());
    app.use(express.json());
    app.get("/health", (req, res) => res.json({ status: "ok" }));
    app.use("/api", createRoutes(container));
    app.use(errorHandler);

    return app;
}

const app = createApp();
module.exports = app;
module.exports.createApp = createApp;
