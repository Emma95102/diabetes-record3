const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000; // 本機 3000，之後要丟 Render 也 ok

// 提供 public 裡的靜態檔案
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
