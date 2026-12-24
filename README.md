# Personal Portfolio

เว็บไซต์ Portfolio ส่วนตัว สร้างด้วย HTML, CSS และ JavaScript ล้วน (ไม่มี framework / build step)

## ฟีเจอร์

- หน้า **Home**, **About**, **Skills**, **Contact** (single-page พร้อม smooth scroll)
- Responsive รองรับมือถือ แท็บเล็ต และคอมพิวเตอร์ พร้อมเมนู hamburger บนมือถือ
- Animation: typing effect, scroll reveal, skill bars, ตัวเลขนับขึ้น, floating blobs, avatar ring
- สลับธีมสว่าง/มืด (จดจำค่าไว้ใน `localStorage`)
- ไฮไลต์เมนูตามส่วนที่กำลังดู, แถบความคืบหน้าการเลื่อน, ปุ่มกลับขึ้นด้านบน
- ฟอร์มติดต่อพร้อมตรวจสอบข้อมูล (เปิดโปรแกรมอีเมลของผู้ใช้ผ่าน `mailto:`)
- รองรับ `prefers-reduced-motion` และ accessibility พื้นฐาน (aria, focus styles)

## โครงสร้างไฟล์

```
.
├── index.html        # โครงสร้างหน้าเว็บ
├── css/style.css     # สไตล์, ธีม, animation และ responsive
├── js/main.js        # การทำงานฝั่ง client
└── assets/favicon.svg
```

## วิธีรัน

เปิด `index.html` ในเบราว์เซอร์ได้ทันที หรือรันผ่าน local server:

```bash
python3 -m http.server 8080
# แล้วเปิด http://localhost:8080
```

## การปรับแต่ง

- แก้ข้อมูลส่วนตัว ทักษะ และลิงก์โซเชียลใน `index.html`
- เปลี่ยนสีหลักที่ตัวแปร `--primary`, `--secondary` ใน `css/style.css`
- เปลี่ยนข้อความ typing ที่ `words` และอีเมลปลายทางที่ `CONTACT_EMAIL` ใน `js/main.js`
