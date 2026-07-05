const app = require("./app");
const { config } = require("./config");

app.listen(config.port, () => {
    console.log(`KTX demo API dang chay tai http://localhost:${config.port}`);
});
