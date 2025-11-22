const STORAGE_KEY = "exerciseRecords";

function loadRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("parse error", e);
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 計算最近 7 天累積運動時間
function calcWeeklyMinutes(records) {
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6); // 含今天共 7 天

  let total = 0;
  records.forEach((r) => {
    if (!r.date || !r.duration) return;
    const d = new Date(r.date);
    if (d >= sevenDaysAgo && d <= now) {
      total += Number(r.duration) || 0;
    }
  });
  return total;
}

// 渲染運動紀錄表
function renderTable() {
  const tbody = document.getElementById("recordBody");
  const weeklySpan = document.getElementById("weeklyMinutes");
  const records = loadRecords();

  // 日期新到舊
  records.sort((a, b) => (a.date < b.date ? 1 : -1));

  tbody.innerHTML = "";

  if (records.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = "目前尚無運動紀錄，先從今天餐後散步 10～15 分鐘開始吧！";
    td.style.textAlign = "center";
    tbody.appendChild(tr).appendChild(td);
  } else {
    records.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.date || ""}</td>
        <td>${r.timePart || ""}</td>
        <td>${r.type || ""}</td>
        <td>${r.duration || ""}</td>
        <td>${r.intensity || ""}</td>
        <td>${r.feeling || ""}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  const weekly = calcWeeklyMinutes(records);
  weeklySpan.textContent = weekly;
}

// 依選項產生餐後運動建議
function getAdvice(afterMealTime, sugarStatus) {
  const list = [];

  // 時間段建議
  if (afterMealTime === "0-30") {
    list.push("剛吃飽不建議馬上做劇烈運動，可以先在家裡站一站、整理桌面、慢慢走動。");
  } else if (afterMealTime === "30-60") {
    list.push("此時很適合「餐後散步」，建議在平地慢走 10～20 分鐘，以可以說話、微微喘為原則。");
  } else if (afterMealTime === "60-120") {
    list.push("可以做稍微有點喘的快走或健走 20～30 分鐘，注意補充水分。");
  } else if (afterMealTime === "180+") {
    list.push("距離上一餐較久，請先評估體力與血糖狀況，再安排 20～30 分鐘的中等強度運動。");
  }

  // 血糖狀態補充建議
  if (sugarStatus === "high") {
    list.push("血糖偏高時，規律的餐後散步有幫助，但若血糖非常高或有不適，請先與醫師討論。");
  } else if (sugarStatus === "low") {
    list.push("若曾出現低血糖或暈眩，運動前務必先確認血糖，避免空腹或藥物作用高峰時做劇烈活動。");
  } else if (sugarStatus === "unknown") {
    list.push("若不常量血糖，建議與醫療團隊討論合適的量測頻率與運動方式。");
  }

  list.push("運動過程中若出現胸悶、頭暈、冒冷汗或心跳過快，請立刻停止並休息，如持續不適請就醫。");

  return list;
}

// 設定今天日期
function setToday() {
  const input = document.getElementById("exDate");
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  input.value = `${y}-${m}-${d}`;
}

document.addEventListener("DOMContentLoaded", () => {
  const adviceForm = document.getElementById("adviceForm");
  const afterMealTime = document.getElementById("afterMealTime");
  const sugarStatus = document.getElementById("sugarStatus");
  const adviceMessage = document.getElementById("adviceMessage");
  const adviceBox = document.getElementById("adviceBox");
  const adviceList = document.getElementById("adviceList");

  const exerciseForm = document.getElementById("exerciseForm");
  const exDate = document.getElementById("exDate");
  const exTimePart = document.getElementById("exTimePart");
  const exType = document.getElementById("exType");
  const exDuration = document.getElementById("exDuration");
  const exIntensity = document.getElementById("exIntensity");
  const exFeeling = document.getElementById("exFeeling");
  const exerciseMessage = document.getElementById("exerciseMessage");
  const clearRecordsBtn = document.getElementById("clearRecords");

  setToday();
  renderTable();

  // 餐後運動建議
  adviceForm.addEventListener("submit", (e) => {
    e.preventDefault();
    adviceMessage.textContent = "";
    adviceMessage.className = "message";

    if (!afterMealTime.value || !sugarStatus.value) {
      adviceMessage.textContent = "請先選擇時間與血糖狀況。";
      adviceMessage.classList.add("error");
      return;
    }

    const list = getAdvice(afterMealTime.value, sugarStatus.value);
    adviceList.innerHTML = "";
    list.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      adviceList.appendChild(li);
    });

    adviceBox.style.display = "block";
    adviceMessage.textContent = "以下為今日建議，請搭配自身狀況與醫師指示調整。";
    adviceMessage.classList.add("success");
  });

  // 儲存運動紀錄
  exerciseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    exerciseMessage.textContent = "";
    exerciseMessage.className = "message";

    if (!exDate.value || !exTimePart.value || !exType.value || !exDuration.value || !exIntensity.value || !exFeeling.value) {
      exerciseMessage.textContent = "請將各項欄位填寫完整。";
      exerciseMessage.classList.add("error");
      return;
    }

    const durationNum = Number(exDuration.value);
    if (isNaN(durationNum) || durationNum <= 0) {
      exerciseMessage.textContent = "請輸入正確的運動時間。";
      exerciseMessage.classList.add("error");
      return;
    }

    const records = loadRecords();
    records.push({
      date: exDate.value,
      timePart: exTimePart.value,
      type: exType.value.trim(),
      duration: durationNum,
      intensity: exIntensity.value,
      feeling: exFeeling.value,
      createdAt: new Date().toISOString(),
    });
    saveRecords(records);
    renderTable();

    exerciseForm.reset();
    setToday();
    exerciseMessage.textContent = "已儲存這次運動紀錄，做得很好，慢慢累積會看見改變。";
    exerciseMessage.classList.add("success");
  });

  // 清除全部紀錄
  clearRecordsBtn.addEventListener("click", () => {
    const ok = window.confirm("確定要清除全部運動紀錄嗎？此動作無法復原。");
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    renderTable();
  });
});
