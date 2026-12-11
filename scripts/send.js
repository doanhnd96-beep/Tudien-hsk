// Gửi thông báo đẩy "từ HSK hôm nay" (tiếng Việt, English, 中文) tới các thiết bị đã đăng ký.
// Biến môi trường: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_SUBSCRIPTION (JSON của một hoặc nhiều thiết bị).
// Chạy thử không gửi: node scripts/send.js --dry
const fs = require("fs");
const path = require("path");

const PER_DAY = 15;
const START = Date.UTC(2026, 11, 11); // ngày 1 của kế hoạch, giờ Việt Nam
const dry = process.argv.includes("--dry");

function vnToday() {
  const s = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }); // yyyy-mm-dd
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

const hsk = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "hsk.json"), "utf8"));
const day = Math.floor((vnToday() - START) / 864e5);
const words = hsk.slice(Math.max(0, day) * PER_DAY, Math.max(0, day) * PER_DAY + PER_DAY);

function firstEn(m) {
  const f = m.split(";")[0];
  return (f.replace(/\(.*?\)/g, "").trim() || f.replace(/[()]/g, "")).slice(0, 48);
}

let payload;
if (!words.length) {
  payload = { title: "HSK 1-6", body: "Bạn đã học hết danh sách HSK 1-6. Mở app để ôn lại.", url: "./" };
} else {
  const levels = [...new Set(words.map((w) => w[0]))].join("-");
  const lines = words.map((w) => `${w[1]} ${w[2].split(" / ")[0]} · ${w[4].split(";")[0].trim()} · ${firstEn(w[3])}`);
  payload = { title: `HSK ngày ${Math.max(0, day) + 1} · cấp ${levels}`, body: lines.join("\n"), url: "./" };
}

console.log(payload.title + "\n" + payload.body);
if (dry) process.exit(0);

const raw = (process.env.PUSH_SUBSCRIPTION || "").trim();
if (!raw) {
  console.log("Chưa có PUSH_SUBSCRIPTION. Mở app, tab HSK, bật thông báo đẩy rồi làm theo hướng dẫn.");
  process.exit(0);
}
let subs;
try {
  const j = JSON.parse(raw);
  subs = Array.isArray(j) ? j : [j];
} catch (e) {
  console.error("PUSH_SUBSCRIPTION không phải JSON hợp lệ.");
  process.exit(1);
}

const webpush = require("web-push");
webpush.setVapidDetails(
  "https://github.com/",
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

(async () => {
  let ok = 0, gone = 0, bad = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification(s, JSON.stringify(payload), { TTL: 6 * 3600, urgency: "normal" });
      ok++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) gone++;
      else { bad++; console.error("Lỗi gửi:", e.statusCode, e.body || e.message); }
    }
  }
  console.log(`Đã gửi: ${ok}, thiết bị đã tắt: ${gone}, lỗi: ${bad}`);
  if (bad) process.exit(1);
})();
