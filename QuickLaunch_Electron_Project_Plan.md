# QuickLaunch — Electron Project Plan

> แผนพัฒนา ระบบสถาปัตยกรรม การทดสอบ และกระบวนการส่งงานขึ้น GitHub  
> **แพลตฟอร์มเป้าหมาย:** Windows 10/11 และ Ubuntu Linux  
> **เทคโนโลยีหลัก:** Electron + React + TypeScript + Node.js  
> **เอกสารฉบับ:** 1.2  
> **สถานะ:** ปรับบทบาททีมแล้ว; ยังไม่เริ่ม implementation  
> **วันที่ทบทวน:** 2026-12-27

## 0. บทบาทและวิธีทำงาน

| บทบาท | ความรับผิดชอบ |
|---|---|
| ผู้ใช้ | ตัดสินใจเรื่อง Scope, UX และข้อแลกเปลี่ยนสำคัญ; ให้สิทธิ์เชื่อมบัญชีหรือทำรายการภายนอกเมื่อจำเป็น |
| Devin (ผู้วางแผน/ผู้ประสานงาน) | ดูแลแผนและ Issue, แตกงานให้ตรวจรับได้, มอบหมายงาน implementation ให้ Codex, กำหนด Test Plan, ตรวจ Diff/ผลทดสอบ, จัดการสถานะและเอกสาร, และดูแล GitHub workflow ตามสิทธิ์ที่เชื่อมต่อ |
| Codex (ผู้ลงมือพัฒนา) | เขียนและแก้โค้ดตาม implementation brief, เพิ่ม self-check ที่เกี่ยวข้อง, รันคำสั่งตรวจสอบที่มีอยู่, และส่งผลการเปลี่ยนแปลงพร้อมไฟล์ที่แก้/ผลตรวจ/ข้อจำกัดให้ Devin |

### วงจรงานต่อ Feature

1. Devin เปิดหรือเตรียม Issue โดยอ้าง Feature ID, ขอบเขต, Acceptance Criteria, Test Plan และ dependency ที่จำเป็น
2. Devin ส่ง implementation brief ให้ Codex ผ่าน integration ที่ใช้งานได้จริง โดยระบุ Repository/Branch และข้อห้ามที่เกี่ยวข้อง
3. Codex ทำ implementation และส่งสรุปไฟล์ที่แก้, ผลคำสั่งที่รัน, OS ที่ทดสอบ, ภาพหน้าจอเมื่อเกี่ยวกับ UI, และ Known Limitations
4. Devin ตรวจ Diff เทียบกับ Scope, ตรวจ CI/หลักฐานทดสอบ และทำ validation เพิ่ม; การทดสอบ Native OS ที่ทำไม่ได้ต้องคงสถานะ Pending
5. Devin จัดการการแก้ข้อบกพร่อง, PR, เอกสารและ GitHub; ปิด Feature และอัปเดตเป็น Done หลัง Merge และเกณฑ์แพลตฟอร์มที่เกี่ยวข้องผ่านหรือมีข้อจำกัดที่ยอมรับแล้ว

**ข้อจำกัดการมอบหมาย:** หากไม่มี Devin MCP หรือ Repository access ให้ทำ implementation brief/ผลการเปลี่ยนแปลงที่พร้อมส่งและแจ้งว่าการประสานงานยังไม่เกิดขึ้น ห้ามอ้างว่า Devin ได้รับงาน ตรวจงาน หรือเริ่มดำเนินการแล้ว

**สถานะ Feature:** `Planned` → `In Progress` → `In Review` → `Done` (Merged); `Blocked` ใช้เมื่อ dependency หรือการทดสอบที่จำเป็นยังทำไม่ได้

**หลักฐานสถานะ:** บันทึก Issue/PR/Commit URL และผลตรวจจริง ห้ามทำเครื่องหมายผ่านจากการคาดการณ์หรือผล CI ที่ไม่ครอบคลุม OS เป้าหมาย

---

## 1. ภาพรวมโครงการ

### 1.1 แนวคิด

**QuickLaunch** เป็น Desktop Application ที่ทำงานอยู่เบื้องหลัง เมื่อผู้ใช้กด Global Hotkey ที่กำหนดไว้ โปรแกรมจะแสดงหน้าต่าง Overlay ลอยอยู่เหนือหน้าต่างอื่น โดยภายในแสดงปุ่มทางลัดสำหรับเปิดแอปพลิเคชันที่ผู้ใช้ตั้งค่าไว้ได้ทันที

ค่าเริ่มต้นแสดง 6 แอป จัดเรียงเป็น Grid 3 คอลัมน์ × 2 แถว ผู้ใช้สามารถเปลี่ยนจำนวนแอป เพิ่ม/ลบ/แก้ไขรายการ เลือกไอคอน กำหนด Hotkey และตั้งค่าหน้าตา Overlay ได้

### 1.2 เป้าหมายหลัก

1. เรียก Overlay ได้จากทุกโปรแกรมด้วย Global Hotkey
2. เปิดแอปที่ตั้งค่าไว้ด้วยการคลิกหรือใช้คีย์บอร์ด
3. ทำงานแบบ Background โดยไม่จำเป็นต้องเปิดหน้าต่างหลักค้างไว้
4. จัดการรายการทางลัดและการตั้งค่าได้จากหน้า Settings
5. ใช้งานได้บน Windows และ Ubuntu โดยแยกการทำงานที่แตกต่างกันตาม OS
6. เมื่อพัฒนาฟีเจอร์ใดเสร็จและผ่านเกณฑ์ทดสอบ ต้อง Push โค้ดขึ้น GitHub พร้อมอัปเดตเอกสารและสถานะงานทุกครั้ง

### 1.3 ขอบเขตเวอร์ชันแรก (MVP)

| รายการ | ขอบเขต MVP |
|---|---|
| ระบบปฏิบัติการ | Windows 10/11, Ubuntu Linux |
| Linux display server | X11 และ Wayland โดยต้องทดสอบแยกกัน |
| Overlay | หน้าต่าง Frameless, Always on Top, แสดง/ซ่อนด้วย Hotkey |
| จำนวนทางลัด | เริ่มต้น 6 รายการ และปรับจำนวนได้ |
| การเพิ่มแอป | เลือกไฟล์/คำสั่ง/รายการแอปที่ระบบรู้จัก |
| การเปิดแอป | เปิดแอปและส่ง Arguments ได้ |
| การควบคุม | คลิก, ESC, Enter และปุ่มลูกศร |
| Settings | Hotkey, จำนวน/การจัดวาง, ธีม, ตำแหน่ง, พฤติกรรม Overlay |
| Background | System Tray และเริ่มพร้อมระบบปฏิบัติการ (เลือกเปิด/ปิดได้) |
| Persistence | บันทึกการตั้งค่าไว้เมื่อปิดและเปิดโปรแกรมใหม่ |
| GitHub | Push ทุกฟีเจอร์ที่ผ่านเกณฑ์ พร้อม Pull Request และ CI |

### 1.4 สิ่งที่ยังไม่รวมใน MVP

- macOS
- Cloud Sync หรือการซิงก์การตั้งค่าระหว่างหลายเครื่อง
- ระบบบัญชีผู้ใช้
- ร้านค้า/ปลั๊กอินสำหรับดาวน์โหลดทางลัด
- การสั่งงานหลายแอปพร้อมกันเป็นชุด
- ระบบอัปเดตแอปอัตโนมัติ (วางแผนเป็นระยะถัดไป)
- การควบคุมหน้าต่างโปรแกรมอื่น เช่น ย้าย/ย่อ/ขยายหน้าต่าง

---

## 2. ข้อกำหนดการทำงาน (Functional Requirements)

### FR-01: Background Application

- เมื่อเปิด QuickLaunch ให้เริ่มทำงานอยู่เบื้องหลัง
- ไม่จำเป็นต้องเปิดหน้า Settings อัตโนมัติทุกครั้ง
- ปิดหน้าต่าง Settings แล้วแอปยังทำงานต่อใน System Tray
- ป้องกันการเปิดโปรแกรมซ้ำหลาย Instance
- มีเมนู Tray เช่น `Show Overlay`, `Settings`, `Quit`
- เมื่อ Quit ต้องยกเลิก Hotkey และปิดหน้าต่าง/Timer/Resource ที่ใช้งานทั้งหมด

**เกณฑ์ยอมรับ:** เปิดแอปแล้วเห็น Tray Icon, เปิด Settings ได้, ปิด Settings แล้ว Hotkey ยังทำงาน และเปิดแอปซ้ำไม่สร้าง Instance ใหม่

### FR-02: Global Hotkey

- ค่าเริ่มต้นเสนอเป็น `Alt+Space` แต่ต้องอนุญาตให้ผู้ใช้เปลี่ยนได้
- Hotkey ต้องเรียก Overlay ได้แม้ผู้ใช้กำลังทำงานอยู่ในแอปอื่น
- กด Hotkey ขณะ Overlay เปิดอยู่ให้ซ่อน Overlay
- ต้องตรวจสอบผลจากการ Register Hotkey ทุกครั้ง
- หากปุ่มถูกใช้โดยโปรแกรมอื่นหรือระบบปฏิบัติการ ต้องแจ้งผู้ใช้และไม่แสดงสถานะว่าเปิดใช้งานสำเร็จ
- ต้องยกเลิก Hotkey เก่าก่อนเปลี่ยนไป Register Hotkey ใหม่
- ต้อง Unregister Hotkey เมื่อออกจากโปรแกรม

**เกณฑ์ยอมรับ:** Register สำเร็จ/ไม่สำเร็จแสดงผลถูกต้อง, เปลี่ยน Hotkey ได้, ไม่เกิดการ Register ซ้ำ และไม่ค้างหลัง Quit

### FR-03: Overlay Window

- เป็นหน้าต่าง Frameless ไม่มี Title Bar
- อยู่เหนือหน้าต่างทั่วไป (Always on Top) เท่าที่ระบบ Window Manager อนุญาต
- ซ่อนเป็นค่าเริ่มต้น แล้วแสดงเมื่อได้รับคำสั่ง
- ขนาดหน้าต่างปรับตามจำนวนรายการและขนาดไอคอน
- แสดงบนจอที่ผู้ใช้กำลังใช้งาน หรือจอที่มี Pointer อยู่ตามการตั้งค่า
- ค่าเริ่มต้นจัดกึ่งกลางจอ
- กด ESC เพื่อปิด
- คลิกด้านนอก Overlay เพื่อปิด (ต้องทดสอบพฤติกรรม Focus บนแต่ละ OS)
- เมื่อกด Hotkey ซ้ำให้ Toggle ซ่อน/แสดง
- หลังเปิดแอปสำเร็จให้ซ่อน Overlay
- หากเปิดแอปไม่สำเร็จ ให้แสดงข้อความผิดพลาดและคง Overlay ไว้ เพื่อให้ลองใหม่ได้

**ข้อควรระวังด้าน UI:** Electron รองรับหน้าต่างโปร่งใส แต่มีข้อจำกัด เช่น พื้นที่โปร่งใสไม่ใช่ Click-through โดยอัตโนมัติ และ CSS blur ไม่สามารถทำให้เห็นพื้นหลังของแอปอื่นที่อยู่ใต้หน้าต่างได้จริง ให้ใช้พื้นหลังโปร่งแสง/เงา/ขอบแทนการรับประกันว่าเป็น Acrylic หรือ Background Blur แบบ Native

### FR-04: Application Shortcuts

แต่ละรายการควรมีข้อมูลอย่างน้อยดังนี้

- ชื่อที่แสดง
- แหล่งเรียกใช้งาน (Executable, Command, Desktop Entry หรือ Shortcut File)
- Arguments แยกเป็น Array ไม่ใช่ Shell String
- Working Directory (ไม่บังคับ)
- ไอคอนหรือแหล่งไอคอน
- สถานะ Enabled/Disabled
- ลำดับการแสดงผล
- หมายเหตุ/คำอธิบาย (ไม่บังคับ)

ความสามารถ:

- เพิ่มรายการ
- แก้ไขรายการ
- ลบรายการ พร้อม Dialog ยืนยัน
- เรียงลำดับด้วย Drag & Drop หรือปุ่มเลื่อนขึ้น/ลง
- ทดลองเปิดรายการก่อนบันทึก
- ตรวจสอบ Path/Command ก่อนบันทึกและก่อน Launch
- แสดงสถานะเมื่อไฟล์ปลายทางถูกย้ายหรือลบ

### FR-05: จำนวนและ Layout

- ค่าเริ่มต้น 6 รายการ
- เลือก Preset เช่น 4, 6, 8, 9, 12 และกำหนดเอง
- กำหนดจำนวนคอลัมน์ได้ หรือใช้ Auto Layout
- รายการที่เกินจำนวนที่แสดงให้ซ่อน/แบ่งหน้า/เลื่อนตามการออกแบบที่ตกลง
- ห้ามตัดรายการออกจากข้อมูลเพียงเพราะจำนวนที่แสดงน้อยกว่า
- UI ต้องรองรับชื่อแอปยาวและไอคอนที่มีขนาดไม่เท่ากัน

**ข้อเสนอเริ่มต้น:** ให้แสดงได้ตั้งแต่ 1–24 รายการ และใช้ Scroll ภายใน Overlay เมื่อพื้นที่ไม่พอ ค่าขีดจำกัดนี้ปรับได้หลังทดสอบ UX

### FR-06: Settings

จัดหน้า Settings เป็นหมวดต่อไปนี้

1. **General** — เริ่มพร้อมระบบ, เปิด/ปิด Tray, ภาษา (ระยะถัดไป)
2. **Hotkey** — ปุ่มเรียก Overlay, เริ่มบันทึกชุดปุ่ม, ตรวจสอบ Conflict/Registration
3. **Shortcuts** — เพิ่ม/แก้ไข/ลบ/เรียงลำดับทางลัด
4. **Overlay** — จำนวนรายการ, คอลัมน์, ขนาด, ตำแหน่ง, ระยะห่าง
5. **Appearance** — Dark/Light/System, Opacity, มุมโค้ง, เงา
6. **Behavior** — ปิดเมื่อคลิกนอกหน้าต่าง, ปิดหลังเปิดแอป, ESC เพื่อปิด
7. **About** — เวอร์ชัน, ลิงก์ GitHub, License, Credits

ทุกค่าต้องบันทึกทันทีหรือมีปุ่ม Apply/Save ที่ชัดเจน และต้องแจ้งเมื่อการตั้งค่าบันทึกไม่สำเร็จ

### FR-07: Keyboard Navigation

- เมื่อ Overlay เปิด ให้ Focus อยู่ใน Overlay อย่างถูกต้อง
- Arrow keys เลื่อนโฟกัสระหว่างรายการ
- Enter เปิดรายการที่เลือก
- ESC ปิด Overlay
- รองรับตัวเลข 1–9 เพื่อเปิดรายการตามลำดับได้ หากไม่ขัดกับการพิมพ์ค้นหา
- ระบุ Focus indicator ให้เห็นชัด
- ต้องไม่ดักคีย์บอร์ดทั่วทั้งระบบนอกช่วงที่ Overlay เปิด

### FR-08: Startup Integration

- ผู้ใช้เลือกเปิด/ปิด Start with OS ได้
- Windows ใช้กลไก Login Item ของ Electron/Windows ตามรูปแบบติดตั้ง
- Ubuntu ใช้ XDG Autostart `.desktop` ที่เหมาะสม
- การปิด Startup ต้องถอนรายการ Autostart ที่แอปสร้างไว้ โดยไม่แตะรายการอื่นของผู้ใช้
- แสดงสถานะที่ตรวจสอบได้ และจัดการกรณี OS ปฏิเสธสิทธิ์

### FR-09: Settings Backup

- บันทึกการตั้งค่าไว้ใน User Data Directory ของ Electron
- มี `schemaVersion` สำหรับการย้ายโครงสร้างข้อมูลในอนาคต
- หาก JSON เสียหาย ให้สำรองไฟล์เดิมและสร้างค่าเริ่มต้นอย่างปลอดภัย พร้อมแจ้งผู้ใช้
- ระยะถัดไปเพิ่ม Export/Import เป็น JSON โดยตรวจสอบ Schema ก่อนนำเข้า

---

## 3. เทคโนโลยีและเครื่องมือ

| ส่วนงาน | เทคโนโลยีที่เสนอ | เหตุผล |
|---|---|---|
| Desktop Runtime | Electron | รองรับ Windows/Linux และมี API สำหรับ Global Shortcut, Window, Tray |
| UI | React + TypeScript | แยก Component และตรวจชนิดข้อมูล |
| Build Frontend | Vite | Dev Server และ Build ที่รวดเร็ว |
| Desktop Packaging | Electron Forge | จัดการ Package, Maker และ Publisher |
| Validation | Zod | ตรวจ Schema ของ Settings และ IPC Payload |
| State | React state ก่อน; เพิ่ม Store เมื่อมีความต้องการชัดเจน | ยังไม่ล็อก dependency ก่อนเห็นรูปแบบ State จริง |
| Unit/Integration Test | Vitest | ทดสอบ Logic และ Service แยกจาก UI |
| UI Test | React Testing Library | ทดสอบการแสดงผลและการโต้ตอบของ Component |
| Electron E2E | เลือกหลังทดลองกับ Electron/Forge รุ่นที่ใช้ | ยืนยันความเข้ากันได้ก่อนเพิ่ม dependency หรือผูก CI |
| Lint/Format | ESLint + Prettier | ลดปัญหารูปแบบและข้อผิดพลาดพื้นฐาน |
| Version Control | Git + GitHub | Branch, Pull Request, Issues, Actions, Releases |
| CI | GitHub Actions | ทดสอบบน Windows และ Ubuntu ทุก Pull Request |

**ข้อกำหนด:** ตรึงเวอร์ชัน Dependency ด้วย Lockfile (`package-lock.json` หรือ Lockfile ของ Package Manager ที่เลือก) และอัปเดต Electron อย่างสม่ำเสมอ โดยตรวจ Release Notes และ Breaking Changes ก่อนอัปเกรด

---

## 4. สถาปัตยกรรมระบบ

### 4.1 หลักการออกแบบ

ใช้ Electron แยกความรับผิดชอบเป็น 3 ส่วนหลัก

```text
┌───────────────────────────────────────────────────────────┐
│                    Electron Main Process                  │
│                                                           │
│  App Lifecycle   Hotkey Manager   Window Manager          │
│       │                │                 │                │
│       ├──────── Launcher Service ────────┤                │
│       ├──────── Settings Service ────────┤                │
│       ├──────── Platform Adapter ────────┤                │
│       └──────── Tray / Startup Service ──┘                │
│                         │                                 │
│                    IPC Validation                         │
└─────────────────────────┬─────────────────────────────────┘
                          │ IPC ผ่าน Preload API เท่านั้น
┌─────────────────────────▼─────────────────────────────────┐
│                     Preload Process                       │
│  เปิดเผย API แบบจำกัด เช่น getSettings(), launchApp()     │
│  ไม่เปิด ipcRenderer หรือ Node API ทั้งก้อนให้ Renderer    │
└─────────────────────────┬─────────────────────────────────┘
                          │ window.quickLaunch
┌─────────────────────────▼─────────────────────────────────┐
│                    Renderer Process                       │
│               React + TypeScript + Vite                   │
│                                                           │
│       Overlay UI              Settings UI                 │
│       - App Grid              - Shortcut Manager           │
│       - Keyboard Focus        - Hotkey Editor              │
│       - Search (later)        - Appearance / Behavior      │
└───────────────────────────────────────────────────────────┘
```

### 4.2 ความรับผิดชอบของแต่ละ Process

**Main Process**

- ควบคุม Lifecycle และ Single Instance Lock
- สร้าง/ซ่อน/แสดง Overlay และ Settings Window
- Register/Unregister Global Hotkey
- อ่าน/เขียนไฟล์ Settings
- เปิดแอปผ่าน Platform Launcher
- ควบคุม System Tray และ Startup
- ตรวจสอบความถูกต้องของทุก IPC Request

**Preload**

- เปิดเผยเฉพาะฟังก์ชันที่ Renderer จำเป็นต้องใช้
- ตรวจ/แปลงข้อมูลก่อนส่งผ่าน IPC ตามความเหมาะสม
- ใช้ `contextBridge.exposeInMainWorld`
- ไม่เปิด `ipcRenderer`, `fs`, `child_process` หรือ API กว้าง ๆ ให้ Renderer ใช้โดยตรง

**Renderer**

- แสดง Overlay และ Settings
- จัดการ UI State และ User Interaction
- เรียก Main Process ผ่าน API ที่ Preload เปิดให้เท่านั้น
- ไม่มีสิทธิ์เรียก Shell, File System หรือ Process โดยตรง

### 4.3 Modules ใน Main Process

| Module | หน้าที่ |
|---|---|
| `AppLifecycle` | Startup, Single Instance, Quit, Cleanup |
| `WindowManager` | สร้าง Overlay/Settings Window และควบคุมสถานะ |
| `HotkeyManager` | ตรวจรูปแบบ, Register, Unregister, Toggle |
| `SettingsService` | โหลด/บันทึก/Validate/Migrate Settings |
| `ShortcutService` | CRUD รายการทางลัดและตรวจความถูกต้อง |
| `LauncherService` | เปิดแอปและจัดการ Error/Exit |
| `PlatformAdapter` | แยกพฤติกรรม Windows และ Linux |
| `IconService` | อ่าน/แปลง/Cache ไอคอน |
| `TrayService` | Tray Menu และสถานะของแอป |
| `StartupService` | Start with OS |
| `IpcController` | รับ IPC และตรวจ sender/payload |
| `Logger` | บันทึก Error ที่ไม่เปิดเผยข้อมูลส่วนตัวเกินจำเป็น |

### 4.4 โครงสร้างโฟลเดอร์ที่เสนอ

```text
quicklaunch/
├─ .github/
│  ├─ ISSUE_TEMPLATE/
│  ├─ PULL_REQUEST_TEMPLATE.md
│  └─ workflows/
│     ├─ ci.yml
│     └─ release.yml
├─ assets/
│  ├─ icons/
│  └─ app-icons/
├─ docs/
│  ├─ PROJECT_PLAN.md
│  ├─ TEST_PLAN.md
│  ├─ ARCHITECTURE.md
│  └─ CHANGELOG.md
├─ src/
│  ├─ main/
│  │  ├─ index.ts
│  │  ├─ lifecycle/
│  │  ├─ windows/
│  │  ├─ hotkeys/
│  │  ├─ services/
│  │  ├─ platform/
│  │  │  ├─ windows/
│  │  │  └─ linux/
│  │  ├─ ipc/
│  │  ├─ tray/
│  │  └─ startup/
│  ├─ preload/
│  │  ├─ index.ts
│  │  └─ api.ts
│  ├─ renderer/
│  │  ├─ app/
│  │  ├─ components/
│  │  ├─ features/
│  │  │  ├─ overlay/
│  │  │  ├─ shortcuts/
│  │  │  ├─ settings/
│  │  │  └─ about/
│  │  ├─ hooks/
│  │  ├─ styles/
│  │  └─ types/
│  └─ shared/
│     ├─ constants/
│     ├─ schemas/
│     ├─ types/
│     └─ ipc-channels.ts
├─ tests/
│  ├─ unit/
│  ├─ integration/
│  ├─ e2e/
│  ├─ fixtures/
│  └─ manual/
├─ scripts/
│  ├─ check-env.*
│  └─ fixtures/
├─ package.json
├─ forge.config.ts
├─ tsconfig.json
├─ vite.config.ts
├─ .editorconfig
├─ .gitignore
└─ README.md
```

ปรับโครงสร้างได้ตาม Template ของ Electron Forge แต่ต้องรักษาการแบ่ง `main`, `preload`, `renderer` และ `shared` ให้ชัดเจน

---

## 5. การออกแบบข้อมูล (Data Model)

### 5.1 ตัวอย่าง `config.json`

ตัวอย่างนี้เป็น Schema ตั้งต้นเพื่อใช้ตกลงรูปแบบข้อมูล ไม่ใช่โค้ดที่ต้องคัดลอกไปใช้โดยไม่ผ่าน Validation

```json
{
  "schemaVersion": 1,
  "general": {
    "startAtLogin": false,
    "minimizeToTray": true,
    "launchOnStartupHidden": true
  },
  "hotkey": {
    "toggleOverlay": "Alt+Space"
  },
  "overlay": {
    "shortcutLimit": 6,
    "columns": 3,
    "placement": "active-display-center",
    "size": "medium",
    "theme": "system",
    "opacity": 92,
    "closeOnOutsideClick": true,
    "closeAfterLaunch": true,
    "rememberPosition": false
  },
  "shortcuts": [
    {
      "id": "example-browser",
      "name": "Browser",
      "enabled": true,
      "sortOrder": 0,
      "icon": {
        "type": "system",
        "path": null
      },
      "launch": {
        "windows": {
          "type": "executable",
          "target": "C:/Path/To/App.exe",
          "args": [],
          "workingDirectory": null
        },
        "linux": {
          "type": "desktop-entry",
          "target": "example-browser.desktop",
          "args": [],
          "workingDirectory": null
        }
      }
    }
  ]
}
```

### 5.2 กฎการจัดเก็บ

- `schemaVersion` ต้องเพิ่มเมื่อมีการเปลี่ยนโครงสร้างที่ไม่เข้ากันกับเวอร์ชันเดิม
- `id` ของ Shortcut ต้องไม่ซ้ำ และไม่ใช้ชื่อแอปเป็น Primary Key
- `args` เป็น Array ของ String เพื่อรักษาขอบเขต Argument และหลีกเลี่ยงการประกอบ Shell Command
- แยกค่า `windows` และ `linux` เพื่อรองรับ Path/วิธีเรียกใช้งานที่แตกต่างกัน
- ค่า Path ที่ไม่มีในเครื่องปัจจุบันต้องไม่ทำให้แอปทั้งตัวเปิดไม่ได้
- ห้ามเก็บข้อมูลลับ เช่น Token หรือ Password ใน Settings
- บันทึกไฟล์แบบ Atomic Write: เขียนไฟล์ชั่วคราว ตรวจผล แล้ว Rename ทับไฟล์จริง
- เก็บ Backup ก่อน Migration หรือเมื่ออ่านไฟล์เดิมไม่สำเร็จ

### 5.3 การเปิดโปรแกรมตาม OS

**Windows**

- รองรับ `.exe` เป็นหลัก
- รองรับ `.lnk` หากมีการแก้ไขให้ Resolve Target/Arguments อย่างถูกต้อง หรือใช้วิธีเปิด Shortcut ผ่านระบบ
- URI Scheme ให้เป็นฟีเจอร์เสริมและต้อง Allowlist Scheme
- ใช้ Process API แบบส่ง Executable และ Array Arguments แยกกัน

**Ubuntu/Linux**

- รองรับ Executable/Command ที่ติดตั้งอยู่ใน PATH
- รองรับ `.desktop` Desktop Entry โดยแยก Desktop ID/Path ออกจาก Command
- ต้องจัดการ Desktop Entry ที่ไม่มีอยู่หรือถูกย้าย
- ต้องคำนึงถึง `Exec` field code และข้อกำหนดของ Desktop Entry ไม่ควรนำข้อความใน `Exec` ไปต่อเป็น Shell Command โดยตรง
- ทดสอบทั้ง GNOME และ KDE หากประกาศรองรับทั้งสอง Desktop Environment

### 5.4 การย้าย Schema

เมื่อเปิดแอป:

1. อ่านไฟล์ Settings
2. Validate ด้วย Schema ตาม `schemaVersion`
3. หากเป็นเวอร์ชันเก่า ให้ Backup แล้ว Migration ทีละเวอร์ชัน
4. Validate ข้อมูลหลัง Migration
5. หากไม่ผ่าน ให้กู้คืนค่าที่ปลอดภัยและแจ้งผู้ใช้
6. ห้ามลบรายการ Shortcut เดิมโดยไม่มีการแจ้ง/สำรอง

---

## 6. การออกแบบหน้าจอและ UX

### 6.1 Overlay

องค์ประกอบหลัก:

- Header ขนาดเล็ก มีชื่อ QuickLaunch และปุ่ม Settings (ถ้าจำเป็น)
- Grid ของ Shortcut Card
- ไอคอนขนาดสม่ำเสมอ พร้อมชื่อแอป
- Focus/Selected State ชัดเจน
- Footer แสดงคำใบ้ `Enter to launch · Esc to close`
- Empty State พร้อมปุ่ม `Add your first app`

### 6.2 Settings

แนะนำให้ใช้ Sidebar ด้านซ้ายและเนื้อหาด้านขวา โดยหน้า Shortcuts เป็นหน้าหลักในการจัดการรายการ และหน้า Hotkey แยกชัดเจน

**ฟอร์มเพิ่ม/แก้ไข Shortcut**

- Application Name — Required
- Platform Target — Required อย่างน้อย OS ปัจจุบัน
- Browse — เปิด Native File Dialog หรือเลือกแอปจากรายการ
- Arguments — เพิ่ม/ลบ Argument ทีละรายการ
- Working Directory — Optional
- Icon — System / Custom File
- Enabled — Boolean
- Test Launch — ทดลองเปิดก่อนบันทึก

### 6.3 UX สำหรับข้อผิดพลาด

| สถานการณ์ | สิ่งที่ UI ควรแสดง |
|---|---|
| Hotkey ถูกใช้แล้ว | แจ้งว่า Register ไม่สำเร็จ พร้อมให้เลือกปุ่มใหม่ |
| Path ไม่พบ | ชื่อแอปยังอยู่ แต่ขึ้นสถานะ Missing Target และมีปุ่มแก้ไข |
| เปิดโปรแกรมไม่สำเร็จ | แจ้ง Error ที่อ่านเข้าใจได้ และไม่ปิด Overlay อัตโนมัติ |
| Settings เสียหาย | แจ้งกู้คืนค่าเริ่มต้น และเก็บไฟล์สำรองไว้ |
| Wayland ไม่อนุญาต Hotkey | แสดงสถานะ/แนวทางตรวจ Portal และ Desktop Identity |
| การบันทึกไม่สำเร็จ | แจ้งว่าไม่ได้บันทึก ห้ามแสดงสถานะ Saved |

---

## 7. การทำงานร่วมกับ Windows และ Ubuntu

### 7.1 Global Hotkey

ใช้ Electron `globalShortcut` ใน Main Process และ Register หลัง `app.whenReady()` เท่านั้น

**Windows**

- ทดสอบ Hotkey ที่ไม่ชนกับ OS หรือแอปที่ใช้งานประจำ
- ตรวจค่าที่ API ส่งกลับจากการ Register
- ทดสอบการเปลี่ยน Layout ภาษา/คีย์บอร์ดและปุ่ม Modifier
- ห้ามสมมติว่า `Alt+Space` ว่างเสมอ เพราะอาจชนกับเมนูหน้าต่างหรือโปรแกรมอื่น

**Ubuntu X11**

- Electron สามารถ Grab Global Shortcut ผ่าน X Server ได้
- ยังต้องทดสอบการชนกับ Window Manager/Desktop Environment

**Ubuntu Wayland**

- Electron ใช้ `org.freedesktop.portal.GlobalShortcuts` แทนการ Grab คีย์โดยตรง
- ต้องกำหนด Desktop Identity ให้ตรงกับไฟล์ `.desktop` ที่ติดตั้ง เช่น reverse-DNS ID
- GNOME อาจแสดง Consent Dialog เมื่อผูก Hotkey ครั้งแรก
- KDE Plasma อาจแสดง/จัดการรายการปุ่มลัดผ่าน System Settings
- การ Register อาจไม่สำเร็จหาก Desktop Identity ไม่ถูกต้อง, Portal ไม่มี/ไม่พร้อม หรือ Desktop Environment ไม่อนุญาต
- ต้องตรวจสถานะจริงจากผลการ Register และแจ้งผู้ใช้เมื่อไม่สำเร็จ
- ทดสอบจาก Build ที่ติดตั้งจริง ไม่ใช่เฉพาะ `npm run dev` เพราะ Desktop Identity และไฟล์ `.desktop` มีผล

**ข้อกำหนดสำคัญ:** Wayland เป็นข้อจำกัดระดับ Desktop Security/Portal ไม่ควรแก้ด้วยการพยายามดักคีย์ทุกปุ่มจาก Renderer หรือใช้วิธีที่ละเมิดข้อจำกัดของระบบ

### 7.2 Overlay Window และ Focus

- ตั้งค่า Frameless/Always-on-Top ตาม Electron API
- ต้องแยกทดสอบ Focus, Blur, Show/Hide และตำแหน่งหน้าต่างตาม OS
- บน Wayland Window Manager อาจควบคุมการวางตำแหน่ง/Focus มากกว่า X11
- อย่าพึ่งพาการวางพิกัดแบบตายตัวโดยไม่ทดสอบหลายจอ
- หน้าต่างโปร่งใสมีข้อจำกัดด้าน Resize และการคลิกทะลุพื้นหลัง ต้องกำหนดขนาดจาก Content หรือใช้หน้าต่างทึบโปร่งแสงที่ปรับขนาดได้ตามความเหมาะสม

### 7.3 Startup

- Windows: ใช้ API ของ Electron `app.setLoginItemSettings` และตรวจสถานะหลังเปลี่ยน
- Ubuntu: สร้าง/ลบไฟล์ XDG Autostart `.desktop` ที่เป็นของ QuickLaunch เท่านั้น
- ทดสอบกรณีผู้ใช้ปิด/เปิด Startup จาก OS Settings ด้วย เพราะสถานะจากแอปอาจต่างจากที่ OS อนุญาตจริง

### 7.4 การ Build/Package

ใช้ Electron Forge เป็นตัวจัดการ Packaging

- Windows: เลือก Installer Maker ที่เหมาะกับการติดตั้ง/ถอนการติดตั้ง เช่น Squirrel.Windows หรือ WiX ตามรูปแบบ Release ที่ตัดสินใจ
- Ubuntu: สร้าง `.deb` เป็นแพ็กเกจหลักสำหรับ Ubuntu
- พิจารณา AppImage ในระยะถัดไปหากต้องการ Portable Distribution
- Build แยกบน Runner ของแต่ละ OS หรือเครื่อง OS จริง ไม่ควรสมมติว่า Build artifact ของทุก OS จะสร้างได้สมบูรณ์จากเครื่องเดียว
- ตรวจชื่อแอป, App ID, Desktop Entry, Icon, Version และ Uninstaller

---

## 8. ความปลอดภัยและความเป็นส่วนตัว

Electron มีสิทธิ์เข้าถึงระบบไฟล์และ Process ของเครื่อง จึงต้องตั้งค่าความปลอดภัยตั้งแต่เริ่มต้น

### 8.1 ค่า BrowserWindow ที่ต้องยึดเป็นแนวทาง

- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true` (เว้นแต่มีเหตุผลทางเทคนิคที่ตรวจสอบแล้วและบันทึกไว้)
- ใช้ Preload API แบบจำกัด
- กำหนด Content Security Policy ที่เข้มงวด
- ไม่โหลด Remote Web Content ในหน้าต่างหลักของแอป
- จำกัด Navigation และการสร้าง New Window

### 8.2 IPC Safety

- ใช้ Channel ที่กำหนดไว้ใน `shared/ipc-channels.ts`
- ตรวจ `event.sender`/ต้นทางของผู้ส่งทุก Channel ที่มีผลต่อระบบ
- Validate Payload ด้วย Schema ก่อนใช้งาน
- Renderer ห้ามส่งคำสั่ง Shell อิสระ
- API สำหรับ Launch ควรรับ Shortcut ID แล้วให้ Main Process อ่านข้อมูลที่ผ่านการตรวจสอบจาก Settings แทนการรับ Arbitrary Command จาก Renderer
- จำกัด File Dialog ให้เปิดเฉพาะการเลือกไฟล์ที่จำเป็น

### 8.3 Process Launch Safety

- หลีกเลี่ยง `shell: true`
- หลีกเลี่ยงการต่อ String เป็นคำสั่ง Shell
- ส่ง Arguments เป็น Array
- ตรวจ Path และชนิด Launch Target
- จำกัด URI Scheme ที่อนุญาต
- ห้ามนำข้อมูลจากชื่อแอป/Path ไปประกอบคำสั่งโดยไม่ Escape/Validate
- บันทึก Error โดยไม่เก็บข้อมูลที่ไม่จำเป็น

### 8.4 Privacy

- ไม่ส่งรายชื่อโปรแกรมที่ติดตั้งไปภายนอก
- ไม่เก็บประวัติการเปิดแอปโดยค่าเริ่มต้น
- ไม่ส่ง Telemetry โดยไม่มีการแจ้งและความยินยอม
- Export Settings ต้องไม่รวม Token, Environment Variables หรือข้อมูลส่วนตัวที่ไม่เกี่ยวข้อง

---

## 9. กลยุทธ์การทดสอบ (Testing Strategy)

ทดสอบ 4 ระดับ: Unit, Integration, End-to-End และ Manual/Platform Validation

### 9.1 Unit Tests

| กลุ่ม | กรณีทดสอบหลัก |
|---|---|
| Settings Schema | ค่าเริ่มต้นถูกต้อง, ค่าผิดชนิด, ค่าขาดหาย, ค่าขอบเขต |
| Settings Migration | Migration จาก Schema เก่า, Migration ซ้ำ, ข้อมูลไม่ครบ |
| Hotkey Parser | รูปแบบถูก/ผิด, Modifier ซ้ำ, ปุ่มไม่รองรับ |
| Layout Calculator | 4/6/8/9/12/Custom, จำนวนคอลัมน์, จอเล็ก |
| Shortcut Validator | ID ซ้ำ, ชื่อว่าง, Path ว่าง, Args ผิดรูปแบบ |
| Launch Argument Builder | Args ที่มี Space, Unicode, Quote, อักขระพิเศษ |
| Config Persistence | บันทึก/อ่าน, Atomic Write, ไฟล์เสียหาย, Permission Error |
| Icon Resolver | Icon หาย, Extension ไม่รู้จัก, Cache Hit/Miss |

### 9.2 Integration Tests

- Settings Service อ่าน/เขียนไฟล์จริงใน Temporary User Data Directory
- Hotkey Manager เรียก Mock ของ `globalShortcut` และตรวจ Register/Unregister
- Shortcut Service เพิ่ม/แก้ไข/ลบและเรียงลำดับ
- Launcher Service ส่ง Executable/Arguments ถูกต้อง
- Launcher Service จัดการกรณี Process Spawn Error และ Exit Code
- IPC ปฏิเสธ Payload ที่ไม่ผ่าน Schema
- IPC ปฏิเสธ Sender ที่ไม่ใช่ Window ของแอป
- Tray Menu เรียกคำสั่งที่ถูกต้อง
- Startup Service เปลี่ยนค่าและตรวจผล

### 9.3 End-to-End Tests

ใช้ Playwright Electron support หรือเครื่องมือ E2E ที่ตรวจสอบกับ Electron Version ที่ใช้อยู่แล้ว

| ID | สถานการณ์ | Expected Result |
|---|---|---|
| E2E-01 | เปิดแอปครั้งแรก | สร้าง Settings ค่าเริ่มต้นและแสดง Tray |
| E2E-02 | เปิด Settings จาก Tray | Settings Window แสดงได้ |
| E2E-03 | ปิด Settings Window | แอปยังทำงานเบื้องหลัง |
| E2E-04 | เปิด Overlay | Overlay แสดง Shortcut ตาม Config |
| E2E-05 | กด ESC | Overlay ปิด |
| E2E-06 | กด Hotkey ซ้ำ | Overlay Toggle ถูกต้อง |
| E2E-07 | คลิก Shortcut Fixture | Fixture App ถูกเรียกและ Overlay ปิดตามค่า |
| E2E-08 | Fixture เปิดไม่ได้ | แสดง Error และ Overlay ยังอยู่ |
| E2E-09 | เพิ่ม/แก้ไข/ลบ Shortcut | ข้อมูลแสดงและคงอยู่หลัง Restart |
| E2E-10 | เปลี่ยนจำนวนรายการ | Grid คำนวณใหม่ถูกต้อง |
| E2E-11 | เปลี่ยนธีม/Opacity | UI อัปเดตและคงค่าหลัง Restart |
| E2E-12 | ปิดและเปิดแอปใหม่ | Settings และ Shortcut ไม่สูญหาย |
| E2E-13 | เปิดแอป Instance ที่สอง | Instance เดิมถูกเรียก/แสดง ไม่เปิดซ้ำ |

**ข้อจำกัดการทำ E2E:** Playwright มีการรองรับ Electron แบบ Experimental ตามเอกสารของ Playwright จึงควรใช้ร่วมกับ Unit/Integration และ Manual Test ไม่ใช้ E2E เป็นหลักฐานเพียงอย่างเดียวสำหรับ Native Hotkey/Portal/Tray

### 9.4 Manual Tests — Windows

ทดสอบบน Windows 10 และ Windows 11 หากประกาศรองรับทั้งสองรุ่น

- [ ] ติดตั้งจาก Installer ใหม่
- [ ] เปิดแอปครั้งแรกและตรวจ Tray
- [ ] Register Hotkey ขณะอยู่บน Desktop
- [ ] Register Hotkey ขณะเปิด Browser/Editor/เกมแบบ Windowed
- [ ] ทดสอบ Hotkey ที่ชนกับระบบหรือแอปอื่น
- [ ] เปิด/ปิด Overlay ซ้ำอย่างน้อย 30 รอบ
- [ ] ทดลองเปิดโปรแกรมจาก Shortcut จริงหลายชนิด
- [ ] Path มี Space และอักขระ Unicode
- [ ] ทดลอง Shortcut ที่ไฟล์ถูกย้าย/ลบ
- [ ] ทดสอบจอเดียวและหลายจอ
- [ ] ทดสอบ Display Scaling 100%, 125%, 150%, 200%
- [ ] ทดสอบการเปลี่ยน Primary Monitor
- [ ] ทดสอบ Start with Windows หลัง Restart
- [ ] ทดสอบ Uninstall และตรวจว่าไม่มี Startup Entry ค้าง

### 9.5 Manual Tests — Ubuntu

ต้องบันทึกผลโดยระบุ Ubuntu Version, Desktop Environment, Display Server และ Electron Build ทุกครั้ง

**Ubuntu GNOME — X11**

- [ ] ติดตั้ง `.deb`
- [ ] Tray/App Indicator แสดงตามสภาพแวดล้อม
- [ ] Global Hotkey Register และ Toggle ได้
- [ ] Overlay อยู่เหนือหน้าต่างอื่น
- [ ] ทดสอบหลายจอและ Scaling
- [ ] Start with OS ทำงาน
- [ ] Uninstall แล้ว Autostart Entry ถูกถอน

**Ubuntu GNOME — Wayland**

- [ ] ตรวจว่า Session เป็น Wayland จริง
- [ ] ตรวจ Desktop Identity และไฟล์ `.desktop`
- [ ] ทดสอบ Portal Consent ครั้งแรก
- [ ] ปิด/เปิดแอปใหม่และตรวจว่า Shortcut Bind กลับมาได้
- [ ] ทดสอบกรณีผู้ใช้ไม่อนุญาต Portal
- [ ] ทดสอบกรณี Portal ไม่มี/ไม่พร้อม
- [ ] ตรวจว่าแอปแจ้ง Register Failure อย่างถูกต้อง
- [ ] ตรวจ Focus, Always-on-Top และการวาง Overlay
- [ ] ทดสอบหลัง Logout/Login และ Restart เครื่อง

**Ubuntu KDE Plasma — Wayland (หากประกาศรองรับ)**

- [ ] ทดสอบการ Bind Shortcut ผ่าน Portal
- [ ] ตรวจรายการ Shortcut ใน System Settings
- [ ] ทดสอบ Toggle, Focus และ Overlay
- [ ] ทดสอบ Tray และ Startup

**Linux ทั่วไป**

- [ ] Path ที่มี Space/Unicode
- [ ] เปิด `.desktop` ที่ถูกต้อง
- [ ] `.desktop` ที่หายหรือ Exec ใช้งานไม่ได้
- [ ] แอปที่ติดตั้งผ่าน Snap/Flatpak (รองรับหรือระบุว่าไม่รองรับให้ชัด)
- [ ] Permission Error และไฟล์ Icon หาย

### 9.6 Test Fixture

สร้างโปรแกรมทดสอบปลอดภัยไว้ใน `tests/fixtures` เช่น

- `fixture-success` — เปิดแล้วสร้างไฟล์ Marker ใน Temporary Directory เพื่อยืนยันว่า Launch สำเร็จ
- `fixture-args` — เขียน Arguments ที่รับมาออกไฟล์ เพื่อทดสอบ Space/Unicode/Quotes
- `fixture-fail` — จบด้วย Exit Code ที่กำหนด
- `fixture-slow` — หน่วงเวลาเพื่อทดสอบ Loading State

ห้ามใช้โปรแกรมจริงที่มีผลกระทบต่อข้อมูลผู้ใช้เป็นตัวทดสอบอัตโนมัติ

### 9.7 Performance / Reliability Tests

กำหนดตัวเลขต่อไปนี้เป็น **เป้าหมายเริ่มต้น** และปรับตามผลวัดจากเครื่องจริง

| ตัวชี้วัด | เป้าหมายเริ่มต้น | วิธีทดสอบ |
|---|---:|---|
| เวลาแสดง Overlay หลัง Hotkey | p95 ไม่เกิน 300 ms บนเครื่องอ้างอิง | วัด 30–50 รอบ |
| Idle CPU | เฉลี่ยต่ำกว่า 1% เมื่อไม่มีการทำงาน | วัด 5 นาที |
| Idle Memory | บันทึก Baseline และติดตามแนวโน้ม; เป้าหมายเริ่มต้นต่ำกว่า 180 MB | Task Manager/System Monitor |
| Toggle Stability | 100 รอบโดยไม่มี Crash/Window ค้าง | Script + Manual |
| Settings Persistence | Restart 10 รอบโดยข้อมูลไม่สูญหาย | Integration/Manual |
| Resource Cleanup | Quit แล้วไม่มี Process ลูกที่แอปสร้างค้างโดยไม่ตั้งใจ | Process Monitor/ps |

อย่าใช้ตัวเลขเหล่านี้เป็นคำโฆษณาจนกว่าจะวัดบน Hardware และ OS ที่ระบุไว้แล้ว

---

## 10. แผนพัฒนาเป็น Phase และ Feature

> หลักการ: ทำทีละ Feature เป็น Vertical Slice ตามความเหมาะสม (โค้ด + UI + Error Handling + Tests + Docs) ให้ Devin จัดการ Branch/PR ตามหัวข้อ 11 หลัง Codex ส่ง implementation; สถานะยังไม่เป็น Done จน Merge และตรวจรับครบ

### Phase 0 — Repository & Development Foundation

**F-000: ตั้งต้น Repository**

งาน:
- [ ] สร้าง GitHub Repository
- [ ] กำหนดชื่อ/คำอธิบาย/License
- [ ] เพิ่ม README, `.gitignore`, `.editorconfig`
- [ ] ตั้ง Branch Protection สำหรับ `main`
- [ ] สร้าง Issue Template และ Pull Request Template
- [ ] ตั้ง Node/Package Manager Version และ Lockfile
- [ ] ตั้ง ESLint, Prettier, TypeScript Strict Mode
- [ ] ตั้ง CI เบื้องต้นบน Windows และ Ubuntu

ทดสอบ:
- [ ] `npm ci` ผ่าน
- [ ] Lint ผ่าน
- [ ] Typecheck ผ่าน
- [ ] CI ทำงานเมื่อ Push และเปิด Pull Request

**GitHub Deliverable:** Initial Commit + Pull Request ที่ทำให้ CI ผ่าน

### Phase 1 — Electron Foundation

**F-001: Electron App Bootstrap**

งาน:
- [ ] สร้าง Electron + React + TypeScript + Vite
- [ ] แยก Main/Preload/Renderer
- [ ] ตั้ง BrowserWindow Security Defaults
- [ ] ตั้ง App ID และ Application Name
- [ ] ตั้ง Dev/Production Build
- [ ] ตั้ง Logger และ Error Boundary ขั้นต้น

ทดสอบ:
- [ ] เปิดใน Dev Mode บน Windows
- [ ] เปิดใน Dev Mode บน Ubuntu
- [ ] Production Build เปิดได้
- [ ] Renderer ไม่มี Node Integration
- [ ] Context Isolation/Sandbox เปิดตามแผน

**GitHub Deliverable:** `feat(app): bootstrap electron desktop application`

**F-002: Single Instance & Background Lifecycle**

งาน:
- [ ] ใช้ Single Instance Lock
- [ ] กำหนดพฤติกรรมเมื่อเปิด Instance ที่สอง
- [ ] กำหนดการ Quit และ Cleanup
- [ ] ป้องกัน Hotkey/Tray/Window Listener ซ้ำ

ทดสอบ:
- [ ] เปิดแอปซ้ำแล้วไม่เกิด Process UI ซ้ำ
- [ ] Quit แล้ว Unregister/Cleanup ครบ
- [ ] Restart แอปแล้วทำงานปกติ

**GitHub Deliverable:** `feat(lifecycle): add single instance and cleanup`

### Phase 2 — Overlay Core

**F-010: Overlay Window**

งาน:
- [ ] สร้าง Frameless Overlay Window
- [ ] ซ่อนเมื่อเริ่มโปรแกรม
- [ ] เพิ่ม Show/Hide/Toggle API ใน Main Process
- [ ] จัดตำแหน่งบน Active Display
- [ ] ตั้ง Always-on-Top ตาม OS
- [ ] เพิ่ม Escape เพื่อปิด
- [ ] ปรับ Focus/Blur Behavior

ทดสอบ:
- [ ] Show/Hide อย่างน้อย 30 รอบ
- [ ] Overlay ซ่อน/แสดงถูกต้องบนทุก OS
- [ ] ไม่บัง Interaction ของ Overlay เอง
- [ ] ตรวจ Focus และ Always-on-Top
- [ ] ทดสอบ Wayland แยกจาก X11

**GitHub Deliverable:** `feat(overlay): add frameless toggleable overlay`

**F-011: Overlay UI & Shortcut Grid**

งาน:
- [ ] สร้าง Grid UI
- [ ] สร้าง Shortcut Card
- [ ] รองรับ 6 รายการค่าเริ่มต้น
- [ ] เพิ่ม Empty State และ Error State
- [ ] เพิ่ม Keyboard Focus Indicator

ทดสอบ:
- [ ] แสดง 0, 1, 4, 6, 8, 9, 12 รายการ
- [ ] ชื่อยาวไม่ทำ Layout แตก
- [ ] ไม่มีไอคอนให้ใช้ Fallback ได้
- [ ] ตรวจ Responsive กับจอเล็ก

**GitHub Deliverable:** `feat(overlay): render configurable shortcut grid`

### Phase 3 — Hotkey System

**F-020: Global Hotkey Manager**

งาน:
- [ ] Register หลัง App Ready
- [ ] Toggle Overlay จาก Hotkey
- [ ] จัดการ Register Failure
- [ ] Unregister ตอนเปลี่ยน Hotkey/Exit
- [ ] เพิ่ม Unit Test สำหรับ Success/Failure/Repeated Register

ทดสอบ:
- [ ] Hotkey ทำงานเมื่อแอปไม่มี Focus
- [ ] Register Conflict มีข้อความแจ้ง
- [ ] กดซ้ำแล้ว Toggle ได้
- [ ] Quit แล้วปล่อย Hotkey

**GitHub Deliverable:** `feat(hotkey): add global shortcut manager`

**F-021: Hotkey Settings UI**

งาน:
- [ ] แสดง Hotkey ปัจจุบัน
- [ ] เพิ่มโหมด Record Key Combination
- [ ] Validate ปุ่ม/Modifier
- [ ] Save แล้ว Register Hotkey ใหม่
- [ ] ถ้า Register ใหม่ไม่สำเร็จ ให้ Rollback ค่าที่ใช้งานล่าสุด

ทดสอบ:
- [ ] เปลี่ยน Hotkey สำเร็จ
- [ ] Hotkey ชนแล้ว Rollback
- [ ] ปิด/เปิดแอปแล้วยังใช้ค่าที่บันทึก
- [ ] ทดสอบคีย์บอร์ดภาษาไทย/อังกฤษและ Modifier

**GitHub Deliverable:** `feat(settings): add hotkey editor`

### Phase 4 — Shortcut Data & Launching

**F-030: Settings Storage & Schema**

งาน:
- [ ] สร้าง Settings Schema
- [ ] สร้างค่า Default
- [ ] อ่าน/เขียน JSON ใน User Data Directory
- [ ] Atomic Write + Backup
- [ ] Schema Version + Migration Interface

ทดสอบ:
- [ ] อ่าน/บันทึกได้
- [ ] ไฟล์ว่าง/เสียหาย/Permission Error
- [ ] Migration จาก Schema เก่า
- [ ] Restart แล้วข้อมูลคงอยู่

**GitHub Deliverable:** `feat(settings): add validated persistent configuration`

**F-031: Shortcut CRUD**

งาน:
- [ ] สร้าง Service เพิ่ม/แก้ไข/ลบ
- [ ] ตรวจ ID ซ้ำ
- [ ] ตรวจข้อมูลจำเป็น
- [ ] บันทึกลำดับรายการ
- [ ] เก็บ Target แยก Windows/Linux

ทดสอบ:
- [ ] CRUD ครบทุกกรณี
- [ ] ข้อมูลผิดไม่ถูกบันทึก
- [ ] รายการ OS อื่นไม่หายเมื่อใช้อีก OS

**GitHub Deliverable:** `feat(shortcuts): add shortcut data management`

**F-032: Platform Launcher**

งาน:
- [ ] สร้าง Launcher Interface กลาง
- [ ] ทำ Windows Executable Adapter
- [ ] ทำ Linux Command/Desktop Entry Adapter
- [ ] ส่ง Arguments แบบ Array
- [ ] จัดการ Missing Target/Spawn Error/Exit Code
- [ ] เพิ่ม Fixture Apps สำหรับ Test

ทดสอบ:
- [ ] Path มี Space/Unicode
- [ ] Arguments แยกถูกต้อง
- [ ] Target หายแล้วแจ้งได้
- [ ] Process เปิดสำเร็จ/ไม่สำเร็จจัดการถูกต้อง
- [ ] ไม่มีการใช้ Shell String ที่ไม่ปลอดภัย

**GitHub Deliverable:** `feat(launcher): support windows and linux app launching`

### Phase 5 — Shortcut Manager UI

**F-040: Add/Edit Shortcut Dialog**

งาน:
- [ ] Browse Target ผ่าน Native Dialog
- [ ] กรอกชื่อ/Target/Arguments/Working Directory
- [ ] เลือก Icon
- [ ] Test Launch
- [ ] Validate ก่อน Save

ทดสอบ:
- [ ] เพิ่ม Shortcut สำเร็จ
- [ ] ยกเลิก Dialog แล้วไม่บันทึก
- [ ] Target ไม่ถูกต้องแสดง Error
- [ ] Test Launch ไม่ทำข้อมูล Settings เปลี่ยน

**GitHub Deliverable:** `feat(shortcuts): add shortcut editor dialog`

**F-041: Shortcut List Management**

งาน:
- [ ] แสดงรายการทั้งหมด
- [ ] Edit/Delete
- [ ] Confirm Delete
- [ ] Drag & Drop หรือปุ่มจัดลำดับ
- [ ] Enable/Disable Shortcut

ทดสอบ:
- [ ] ลบเฉพาะรายการที่เลือก
- [ ] เปลี่ยนลำดับแล้ว Overlay อัปเดต
- [ ] Disabled ไม่แสดง/ไม่เปิดตาม UX ที่กำหนด

**GitHub Deliverable:** `feat(settings): manage shortcut list`

**F-042: Shortcut Icon Service**

งาน:
- [ ] อ่าน Icon จาก Target เมื่อระบบรองรับ
- [ ] รองรับ Custom Icon
- [ ] Cache Icon
- [ ] Fallback Icon เมื่ออ่านไม่ได้

ทดสอบ:
- [ ] Icon หาย
- [ ] Icon Format ไม่รองรับ
- [ ] เปลี่ยน Icon แล้ว Refresh
- [ ] Cache ไม่แสดง Icon เก่าหลังเปลี่ยน

**GitHub Deliverable:** `feat(icons): add shortcut icon resolution`

### Phase 6 — Layout, Interaction & Appearance

**F-050: Dynamic Grid Settings**

งาน:
- [ ] เลือกจำนวนรายการแสดง
- [ ] เลือกจำนวนคอลัมน์/Auto Layout
- [ ] รองรับ Scroll เมื่อพื้นที่ไม่พอ
- [ ] รักษาลำดับรายการ

ทดสอบ:
- [ ] Preset ทั้งหมด
- [ ] Custom Count
- [ ] จอเล็ก/ชื่อยาว/จำนวนมาก

**GitHub Deliverable:** `feat(overlay): add dynamic grid layout settings`

**F-051: Keyboard Navigation**

งาน:
- [ ] Arrow keys
- [ ] Enter to Launch
- [ ] ESC to Close
- [ ] Focus Management
- [ ] เลขลัด 1–9 (ถ้าไม่ชนกับ Search)

ทดสอบ:
- [ ] Tab/Arrow/Enter/ESC
- [ ] Focus ไม่หลุดไป Window อื่นโดยไม่ตั้งใจ
- [ ] ไม่มี Global Keyboard Listener เมื่อ Overlay ปิด

**GitHub Deliverable:** `feat(overlay): add keyboard navigation`

**F-052: Appearance & Behavior Settings**

งาน:
- [ ] Dark/Light/System Theme
- [ ] Opacity/Size/Spacing
- [ ] Position
- [ ] Close on Outside Click
- [ ] Close After Launch
- [ ] Remember Position

ทดสอบ:
- [ ] ทุกค่าบันทึกได้
- [ ] Restart แล้วคงค่า
- [ ] โปร่งใสบน Windows/Ubuntu แสดงได้เหมาะสม
- [ ] ไม่อ้างว่ามี Background Blur จริงหาก OS ไม่รองรับ

**GitHub Deliverable:** `feat(settings): add overlay appearance and behavior controls`

### Phase 7 — Tray & Startup

**F-060: System Tray**

งาน:
- [ ] เพิ่ม Tray Icon
- [ ] เมนู Show Overlay / Settings / Quit
- [ ] Tooltip และ Icon ตาม OS
- [ ] จัดการ Tray Icon Missing/Unavailable

ทดสอบ:
- [ ] เมนูทุกข้อทำงาน
- [ ] ปิด Window แล้ว Tray ยังอยู่
- [ ] Quit จาก Tray ปิด Resource ครบ

**GitHub Deliverable:** `feat(tray): add system tray menu`

**F-061: Start with OS**

งาน:
- [ ] Toggle ใน Settings
- [ ] Windows Startup Integration
- [ ] Ubuntu XDG Autostart
- [ ] เริ่มแบบ Hidden
- [ ] Remove Entry เมื่อปิด Feature/Uninstall ตามที่กำหนด

ทดสอบ:
- [ ] Enable/Disable
- [ ] Restart OS
- [ ] ตรวจสถานะจาก OS Settings
- [ ] ถอนการติดตั้งแล้วไม่มี Entry ค้าง

**GitHub Deliverable:** `feat(startup): add launch at login support`

### Phase 8 — Linux Wayland & Platform Hardening

**F-070: Linux Desktop Identity & Portal Validation**

งาน:
- [ ] กำหนด Desktop Name ให้ตรงกับ `.desktop` Entry
- [ ] ตรวจว่า Package ติดตั้ง Desktop Entry ได้ถูกต้อง
- [ ] จัดการ Portal Registration Failure
- [ ] เพิ่มคำแนะนำสำหรับ GNOME/KDE
- [ ] ทดสอบ Installed Build บน Wayland จริง

ทดสอบ:
- [ ] GNOME Wayland Consent ครั้งแรก
- [ ] Relaunch แล้ว Bind ซ้ำ
- [ ] User Deny
- [ ] Portal Unavailable
- [ ] Desktop Identity ไม่ตรง
- [ ] KDE Plasma Wayland หากอยู่ในขอบเขต Support

**GitHub Deliverable:** `fix(linux): harden wayland global shortcut registration`

**F-071: Cross-platform Hardening**

งาน:
- [ ] ทบทวน Display/Focus/Always-on-Top
- [ ] ทดสอบ Multi-monitor
- [ ] ทดสอบ DPI/Scaling
- [ ] ทบทวน Path และ Launcher Error
- [ ] ปรับ UX สำหรับ Platform ที่ API มีข้อจำกัด

ทดสอบ:
- [ ] Manual Test Matrix ผ่าน
- [ ] ไม่มี Critical/High Bug ค้าง
- [ ] บันทึก Known Limitations

**GitHub Deliverable:** `fix(platform): harden windows and ubuntu behavior`

### Phase 9 — Packaging, CI & Release

**F-080: Packaging**

งาน:
- [ ] ตั้ง Electron Forge Makers
- [ ] Windows Installer
- [ ] Ubuntu `.deb`
- [ ] Icon/Metadata/Version
- [ ] Uninstall Behavior

ทดสอบ:
- [ ] ติดตั้งบนเครื่อง Clean VM
- [ ] เปิดหลังติดตั้ง
- [ ] Settings อยู่หลัง Update/Repair ตามที่กำหนด
- [ ] Uninstall ไม่ลบข้อมูลผู้ใช้โดยไม่แจ้ง

**GitHub Deliverable:** `build(release): package windows and ubuntu installers`

**F-081: CI Matrix & Release Pipeline**

งาน:
- [ ] CI บน Windows และ Ubuntu
- [ ] Lint/Typecheck/Unit/Integration
- [ ] E2E ในสภาพแวดล้อมที่รองรับ
- [ ] Build Artifact
- [ ] เก็บ Artifact ให้ดาวน์โหลดจาก Workflow
- [ ] Release Workflow ทำงานเมื่อ Tag Version เท่านั้น

ทดสอบ:
- [ ] Pull Request ที่ Test Fail ต้อง Merge ไม่ได้
- [ ] Push Feature Branch แล้ว CI ทำงาน
- [ ] Tag Release แล้ว Artifact ถูกสร้าง
- [ ] ตรวจ SHA/Version ของไฟล์ที่ Release

**GitHub Deliverable:** `ci: add cross-platform test and release workflows`

---

## 11. กระบวนการ GitHub หลังจบทุก Feature (บังคับใช้)

### 11.1 หลักการ

**ทุก Feature ต้องมี Branch และ PR บน GitHub เมื่อพร้อมให้ตรวจ** ไม่รอให้จบทั้ง Phase; การ Push/เปิด PR เป็นขั้นตอนก่อน Review และไม่ถือว่า Feature ผ่าน DoD หรือเสร็จแล้ว

แนวทางที่แนะนำคือ Feature Branch + Pull Request เพื่อให้ `main` มีเฉพาะงานที่ผ่าน CI แล้ว

### 11.2 ขั้นตอนมาตรฐานต่อ Feature

1. **สร้าง GitHub Issue** — ระบุ Feature ID เช่น `F-020`, Scope, Acceptance Criteria และ Tests
2. **สร้าง Branch** — `feature/F-020-global-hotkey-manager`
3. **พัฒนาเฉพาะ Scope** — หลีกเลี่ยงการรวมงานคนละ Feature ใน Branch เดียว
4. **เขียน/ปรับ Tests** — Unit/Integration/E2E ที่เกี่ยวข้อง
5. **รันทดสอบในเครื่อง** — Lint, Typecheck, Tests และ Build ตามที่ Feature ต้องใช้
6. **อัปเดตเอกสาร** — เช็กสถานะในแผนงาน, README, Known Limitations และ CHANGELOG ตามความเหมาะสม
7. **Commit** — ใช้ข้อความสื่อความหมายและระบุ Feature
8. **Push Branch ขึ้น GitHub** — ทำทันทีเมื่อผ่าน Local Quality Gate
9. **เปิด Pull Request** — ลิงก์กลับไป Issue, สรุปสิ่งที่ทำ, วิธีทดสอบ, แนบภาพ/วิดีโอเมื่อเป็น UI Feature
10. **รอ GitHub Actions ผ่าน** — ห้าม Merge เมื่อ Required Checks ไม่ผ่าน
11. **Review และ Merge** — หลังตรวจ Diff และผลทดสอบ
12. **อัปเดตสถานะหลัง Merge** — บันทึก Commit/PR/Merge Link และปิด Issue เมื่อ Acceptance Criteria ผ่าน

### 11.3 คำสั่ง Git ตัวอย่าง

```bash
# ตรวจสถานะก่อนเริ่ม
 git status

# สร้าง Feature Branch
 git switch -c feature/F-020-global-hotkey-manager

# หลังแก้ไขและทดสอบแล้ว
 npm run lint
 npm run typecheck
 npm run test:unit
 npm run test:integration
 npm run build

# Stage และ Commit
 git add .
 git commit -m "feat(hotkey): add global shortcut manager"

# Push ขึ้น GitHub ทันทีเมื่อ Feature ผ่าน Local Quality Gate
 git push -u origin feature/F-020-global-hotkey-manager
```

จากนั้นเปิด Pull Request บน GitHub และรอ CI/Review ก่อน Merge

> คำสั่ง `test:integration` หรือ Script ชื่ออื่นต้องสร้างใน `package.json` ให้ตรงกับระบบทดสอบจริงก่อนนำไปใช้ หาก Feature ใดยังไม่มี E2E Test ต้องบันทึกเหตุผลและ Manual Test ที่ใช้แทนไว้ใน PR

### 11.4 Commit Message Convention

ใช้รูปแบบ Conventional Commits:

```text
<type>(<scope>): <short description>
```

ตัวอย่าง:

- `feat(overlay): add frameless launcher window`
- `feat(hotkey): add configurable global shortcut`
- `fix(linux): handle wayland portal registration failure`
- `test(launcher): cover arguments with unicode paths`
- `docs(plan): update feature completion status`
- `build(release): configure ubuntu deb package`

ประเภทที่ใช้:

| Type | ใช้เมื่อ |
|---|---|
| `feat` | เพิ่มความสามารถใหม่ |
| `fix` | แก้ Bug |
| `test` | เพิ่ม/แก้การทดสอบ |
| `docs` | แก้เอกสาร |
| `refactor` | ปรับโครงสร้างโดยไม่เปลี่ยนพฤติกรรม |
| `build` | Build/Packaging/Dependency |
| `ci` | GitHub Actions/CI |
| `chore` | งานดูแล Repository ทั่วไป |

### 11.5 Pull Request Template — สิ่งที่ต้องมี

ทุก PR ต้องมีข้อมูลดังนี้

```markdown
## Feature / Issue
Closes #<issue-number>
Feature ID: F-xxx

## Changes
- สิ่งที่เพิ่ม/แก้ไข

## Tests
- [ ] Lint
- [ ] Typecheck
- [ ] Unit Tests
- [ ] Integration Tests
- [ ] E2E Tests หรือระบุเหตุผลที่ยังไม่มี
- [ ] Manual Test (ระบุ OS/Environment)

## Screenshots / Recording
- แนบเมื่อมีการเปลี่ยน UI

## Risks / Known Limitations
- ระบุข้อจำกัดและผลกระทบ

## Checklist
- [ ] อัปเดตเอกสารแล้ว
- [ ] ไม่มี Secret/Token ใน Commit
- [ ] ไม่มี Debug Code ที่ไม่จำเป็น
- [ ] CI ผ่าน
```

### 11.6 GitHub Actions — CI ที่ต้องมี

Trigger:

- `push` ทุก Feature Branch และ `main`
- `pull_request` เข้า `main`

Job ขั้นต่ำ:

1. Checkout
2. Setup Node.js เวอร์ชันที่โครงการกำหนด
3. ติดตั้ง Dependencies ด้วย Lockfile (`npm ci`)
4. Lint
5. Typecheck
6. Unit Tests
7. Integration Tests
8. E2E Tests เท่าที่ Runner รองรับ
9. Build/Package Smoke Test
10. Upload Build Artifacts สำหรับตรวจสอบเมื่อจำเป็น

Matrix ขั้นต่ำ:

| Runner | จุดประสงค์ |
|---|---|
| `windows-latest` | ตรวจ TypeScript/Tests/Build ฝั่ง Windows |
| `ubuntu-latest` | ตรวจ TypeScript/Tests/Build ฝั่ง Linux |

Linux UI Test แบบ Headless อาจต้องใช้ `xvfb-run` หรือ Virtual Display แต่ CI แบบ Headless **ไม่แทน** การทดสอบ Global Hotkey/Wayland Portal บน Ubuntu Desktop จริง

### 11.7 Branch Protection

ตั้งค่าบน `main`:

- Require Pull Request ก่อน Merge
- Require GitHub Actions Checks ผ่าน
- Require Branch Up To Date (หาก Workflow เหมาะสม)
- Block Force Push
- Block Deletion
- Require Review อย่างน้อย 1 คนเมื่อมีผู้ร่วมพัฒนามากกว่า 1 คน

### 11.8 Push ทุก Feature ไม่เท่ากับ Release ทุก Feature

- **ทุก Feature:** Push Branch + PR + CI + Merge หลังผ่านเกณฑ์
- **ทุก Milestone:** สร้าง Version/Pre-release เมื่อมีชุดความสามารถที่พร้อมให้ทดลอง
- **Stable Release:** สร้าง Git Tag เช่น `v1.0.0` แล้วให้ Release Workflow สร้าง Installer และ GitHub Release

ไม่จำเป็นต้องสร้าง GitHub Release ใหม่ทุก Feature เพราะจะทำให้ประวัติ Release ถี่และผู้ใช้สับสน แต่ Source Code ต้องขึ้น GitHub ทุก Feature ตามข้อกำหนด

---

## 12. Definition of Done (DoD)

Feature จะถือว่าเสร็จได้เมื่อครบทุกข้อที่เกี่ยวข้อง

- [ ] ทำงานตรง Acceptance Criteria ของ Feature
- [ ] มี Loading/Empty/Error State ตามความเหมาะสม
- [ ] Validate Input และ Error Handling แล้ว
- [ ] มี Unit/Integration/E2E Test ตามระดับความเสี่ยง
- [ ] ทดสอบบน OS ที่ Feature กระทบ
- [ ] ตรวจว่าไม่ทำให้ Feature เดิม Regression
- [ ] ไม่มี Console Error/Unhandled Rejection ที่ทราบและยังไม่จัดการ
- [ ] ตรวจ Security/IPC/Process Execution หากเกี่ยวข้อง
- [ ] อัปเดต README/Architecture/Test Plan/Project Plan ตามจำเป็น
- [ ] Commit Message ถูก Convention
- [ ] Push Feature Branch ขึ้น GitHub
- [ ] เปิด PR และ CI ผ่าน
- [ ] Merge แล้วปิด Issue และทำเครื่องหมาย Feature Complete

**ข้อยกเว้น:** หากฟีเจอร์ทำงานได้บน Windows แต่มีข้อจำกัดบน Ubuntu Wayland ห้ามระบุว่ารองรับ Cross-platform ครบ ให้แยก Platform Status และเปิด Issue สำหรับสิ่งที่ยังไม่ผ่าน การ Merge อาจทำได้เมื่อข้อจำกัดถูกระบุชัดและผู้รับผิดชอบยอมรับ แต่สถานะ Support ของ Wayland ต้องยังเป็น Pending/Unsupported ตามผลจริง

---

## 13. แผน Regression Test ก่อนแต่ละ Milestone

ก่อนปิดแต่ละ Phase ให้รันทดสอบชุดต่อไปนี้

- [ ] เปิดแอปจาก Clean Install
- [ ] เปิดแอปจาก Existing Install ที่มี Settings เดิม
- [ ] เปิด Overlay จาก Hotkey
- [ ] ปิด Overlay ด้วย ESC และคลิกด้านนอก
- [ ] เปิด Shortcut จริงอย่างน้อย 3 แอป
- [ ] เปิด Shortcut ที่ Target หาย
- [ ] เปลี่ยน Hotkey และ Restart
- [ ] เพิ่ม/แก้ไข/ลบ/เรียง Shortcut
- [ ] เปลี่ยนจำนวนรายการและ Theme
- [ ] Quit จาก Tray
- [ ] Start with OS
- [ ] ตรวจว่าไม่มี Process/Listener ค้าง
- [ ] ตรวจ Settings Migration/Recovery
- [ ] ติดตั้ง Package บนเครื่องสะอาด
- [ ] ตรวจ Uninstall
- [ ] ตรวจ Windows และ Ubuntu X11/Wayland ตาม Scope ของ Milestone

---

## 14. ความเสี่ยงและแนวทางลดความเสี่ยง

| ความเสี่ยง | ผลกระทบ | แนวทางรับมือ |
|---|---|---|
| Hotkey ชนกับ OS/แอปอื่น | เรียก Overlay ไม่ได้ | ตรวจ Register Result, แจ้งผู้ใช้, ให้เปลี่ยน Hotkey |
| Wayland Portal ไม่พร้อม/ไม่อนุญาต | Global Hotkey ไม่ทำงาน | ตรวจ Desktop Identity, แสดง Portal Error, มี Manual Validation |
| Focus/Always-on-Top แตกต่างกันตาม WM | Overlay แสดงผิดตำแหน่ง/ไม่รับคีย์ | ทดสอบ X11/Wayland และ Desktop Environment แยกกัน |
| Transparency มีข้อจำกัด | UI ไม่เหมือน Design | ใช้พื้นหลังโปร่งแสงแบบ CSS และไม่รับประกัน Native Blur |
| Path ของแอปเปลี่ยน | Shortcut เปิดไม่ได้ | ตรวจ Target ตอน Launch และแสดง Missing Target |
| Arguments ถูกแยกผิด | เปิดแอปไม่ถูกต้อง | เก็บ Args เป็น Array และมี Fixture Test |
| Settings File เสียหาย | ข้อมูลทางลัดหาย | Atomic Write, Backup, Schema Migration |
| Electron Security Misconfiguration | เสี่ยงรันโค้ด/คำสั่งไม่พึงประสงค์ | Context Isolation, Sandbox, IPC Validation, ไม่ใช้ Shell String |
| Build ต่าง OS | Installer ใช้ไม่ได้ | Build/Test บน Native OS Runner และ Clean VM |
| E2E ไม่ครอบคลุม Native API | Test ผ่านแต่ Hotkey จริงเสีย | Manual Test บนเครื่อง/Session จริง |

---

## 15. Milestone และเกณฑ์ส่งมอบ

| Milestone | Features | ผลส่งมอบ |
|---|---|---|
| M0 — Foundation | F-000 ถึง F-002 | เปิดแอป Electron ได้และมี Background Lifecycle |
| M1 — Overlay MVP | F-010 ถึง F-011 | Overlay แสดง Grid ได้ |
| M2 — Hotkey MVP | F-020 ถึง F-021 | Toggle Overlay ด้วย Hotkey ที่ปรับได้ |
| M3 — Launch MVP | F-030 ถึง F-032 | บันทึก Shortcut และเปิดโปรแกรมได้ |
| M4 — Settings UX | F-040 ถึง F-042 | เพิ่ม/แก้ไข/ลบ/จัดการไอคอน |
| M5 — Personalization | F-050 ถึง F-052 | ปรับ Layout/Keyboard/Appearance |
| M6 — Background Integration | F-060 ถึง F-061 | Tray และ Start with OS |
| M7 — Linux Compatibility | F-070 ถึง F-071 | ผ่านการทดสอบ X11/Wayland ตาม Support Matrix |
| M8 — Distribution | F-080 ถึง F-081 | Installer Windows/Ubuntu และ CI/Release |

### Release Gate สำหรับ v1.0.0

- [ ] ฟีเจอร์ MVP ทั้งหมดผ่าน DoD
- [ ] ไม่มี Critical/High Bug ที่ยังเปิดอยู่
- [ ] Windows Installer ผ่าน Clean Install/Upgrade/Uninstall Test
- [ ] Ubuntu `.deb` ผ่าน Clean Install/Upgrade/Uninstall Test
- [ ] Global Hotkey ผ่าน Manual Test บน Windows
- [ ] Global Hotkey ผ่าน Manual Test บน Ubuntu X11 และ Wayland ตามรายการที่ประกาศรองรับ
- [ ] Settings/Shortcut คงอยู่หลัง Restart
- [ ] Security Review ผ่าน
- [ ] README มีวิธีติดตั้ง/ใช้งาน/แก้ปัญหา
- [ ] CHANGELOG และ Release Notes ครบ
- [ ] Tag Version และ GitHub Release ถูกต้อง

---

## 16. README ที่ควรมีใน GitHub Repository

README ควรประกอบด้วย

1. ชื่อและภาพหน้าจอ QuickLaunch
2. คำอธิบายโปรแกรม
3. ฟีเจอร์หลัก
4. OS/Environment ที่รองรับจริง
5. วิธีติดตั้งบน Windows
6. วิธีติดตั้งบน Ubuntu
7. หมายเหตุ Wayland Portal และการอนุญาต Hotkey
8. วิธีตั้งค่า Hotkey
9. วิธีเพิ่ม/แก้ไข Shortcut
10. วิธี Build จาก Source
11. วิธี Run Tests
12. Known Issues
13. License และ Third-party Notices
14. ลิงก์ Issues/Discussions/Release

---

## 17. Definition of Support สำหรับแพลตฟอร์ม

อย่าใช้คำว่า “รองรับ Ubuntu” โดยไม่ระบุสภาพแวดล้อม ให้ประกาศ Support Matrix ตามผลทดสอบจริง เช่น

| Platform | ระดับการรองรับที่ต้องพิสูจน์ |
|---|---|
| Windows 10 | Install, Tray, Hotkey, Overlay, Launch, Startup |
| Windows 11 | Install, Tray, Hotkey, Overlay, Launch, Startup |
| Ubuntu GNOME X11 | Hotkey, Overlay, Launch, Tray, Startup |
| Ubuntu GNOME Wayland | Portal, Hotkey Consent, Overlay, Launch, Startup |
| Ubuntu KDE Wayland | ทดสอบเพิ่มเติมก่อนประกาศรองรับ |

เมื่อพบปัญหาบน Environment ใด ให้บันทึก OS Version, Desktop Environment, Session Type, Electron Version, App Version, Log และขั้นตอนทำซ้ำ เพื่อให้แก้ไขได้ตรงจุด

---

## 18. เอกสารอ้างอิงทางเทคนิค

ลิงก์ต่อไปนี้เป็นเอกสารหลักที่ควรตรวจซ้ำระหว่างพัฒนา เพราะรายละเอียดอาจเปลี่ยนตาม Electron/Playwright/Forge รุ่นที่ใช้

### Electron

- [Global Shortcut](https://www.electronjs.org/docs/latest/api/global-shortcut) — Global Hotkey และ Linux Wayland Portal
- [Security](https://www.electronjs.org/docs/latest/tutorial/security) — Security Checklist สำหรับ Electron
- [Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation) — การแยก Context ของ Preload/Renderer
- [IPC](https://www.electronjs.org/docs/latest/tutorial/ipc) — การสื่อสาร Main/Renderer
- [BrowserWindow](https://www.electronjs.org/docs/latest/api/browser-window) — การสร้างและควบคุม Window
- [Custom Window Styles](https://www.electronjs.org/docs/latest/tutorial/custom-window-styles) — Frameless/Transparent Window และข้อจำกัด
- [App](https://www.electronjs.org/docs/latest/api/app) — Lifecycle และ Login Item Settings
- [Automated Testing](https://www.electronjs.org/docs/latest/tutorial/automated-testing) — แนวทางทดสอบ Electron

### Test และ Build

- [Playwright Electron API](https://playwright.dev/docs/api/class-electron) — การควบคุม Electron สำหรับ E2E (ตรวจสถานะ Experimental/Compatibility ก่อนใช้)
- [Electron Forge](https://www.electronforge.io/) — Packaging และ Distribution
- [Electron Forge Debian Maker](https://www.electronforge.io/config/makers/deb) — สร้างแพ็กเกจ `.deb`
- [Electron Forge GitHub Publisher](https://www.electronforge.io/config/publishers/github) — Publish Artifact ไป GitHub Releases
- [GitHub Actions Documentation](https://docs.github.com/actions) — CI Workflow

---

## 19. ข้อตกลงการทำงานเมื่อเริ่มพัฒนา

1. ใช้เอกสารนี้เป็น Source of Truth ของ Scope และ Acceptance Criteria; เปลี่ยน Scope ให้บันทึกเหตุผลและผู้อนุมัติ
2. Devin ประสานงาน วางแผน ทดสอบ ตรวจรับ และดูแล GitHub; Codex เป็นผู้ลงมือพัฒนาตาม implementation brief
3. ก่อนเริ่ม Feature ให้เปิด Issue และระบุ Tests ที่จะใช้ รวม OS/Environment ที่ต้องพิสูจน์
4. Codex ส่ง implementation พร้อม Success/Error State, self-check และสรุปสิ่งที่เปลี่ยน
5. Devin ตรวจ Scope, Diff, Test Plan, หลักฐานทดสอบ และ CI; ขอแก้ไขเมื่อเกณฑ์ไม่ผ่าน และดูแลการส่ง PR
6. ไม่ Merge เมื่อ CI ไม่ผ่าน หรือมี Regression ที่ยังไม่อธิบาย
7. อัปเดตสถานะ Checklist และลิงก์ PR/Commit หลัง Merge; ก่อนหน้านั้นใช้สถานะ In Progress/In Review
8. ทดสอบ Windows, Ubuntu X11 และ Ubuntu Wayland ตาม Feature ที่เปลี่ยน; ผลจาก OS เดียวห้ามใช้แทนทุกแพลตฟอร์ม
9. หากทดสอบ Native OS ไม่ได้ ให้บันทึก Pending/Blocked พร้อมเหตุผลและ Issue; ห้ามนับเป็นผ่าน
10. GitHub Release ทำเมื่อถึง Milestone/Version ที่พร้อมแจกจ่าย ส่วน Feature Branch/PR ใช้ส่งงานทุก Feature

### สิ่งที่ต้องมีใน implementation brief จาก Devin ให้ Codex

- Feature ID และลิงก์ Issue/Repository/Branch
- เป้าหมายและสิ่งที่อยู่นอก Scope
- Acceptance Criteria ที่ทดสอบซ้ำได้
- คำสั่งตรวจสอบที่มีอยู่จริงใน Repository; ห้ามสมมติ script ที่ยังไม่มี
- OS/Environment ที่ต้องทดสอบ และวิธีบันทึกผลที่ทำไม่ได้
- Codex ไม่เปลี่ยน Scope โดยเงียบ ๆ และรายงานไฟล์/การตัดสินใจที่เปลี่ยน; Devin ดูแล Secrets และการ Push/PR ตามนโยบาย Repository

---

## 20. สรุปแนวทางตัดสินใจที่ล็อกไว้ในแผน

| หัวข้อ | ข้อสรุปเริ่มต้น |
|---|---|
| ชื่อโปรเจกต์ | QuickLaunch (ชื่อชั่วคราว เปลี่ยนได้) |
| Framework | Electron |
| Frontend | React + TypeScript + Vite |
| Packaging | Electron Forge |
| ค่า Hotkey เริ่มต้น | `Alt+Space` (ต้อง Register Test และเปลี่ยนได้) |
| จำนวนทางลัดเริ่มต้น | 6 รายการ |
| Layout เริ่มต้น | Grid 3 × 2 |
| Overlay | Frameless, Hidden on Startup, Always on Top ตาม OS |
| Settings | JSON + Schema Validation + Migration |
| Security | Context Isolation + No Node Integration + Sandbox + IPC Validation |
| Tests | Vitest + React Testing Library + Playwright Electron + Manual Tests |
| Git Workflow | Feature Branch → Push → PR → CI → Review → Merge |
| GitHub Update | Push ทุก Feature ที่ผ่าน DoD |
| Release | สร้าง Release เมื่อถึง Milestone/Version ไม่ใช่ทุก Feature |

**ลำดับเริ่มงานที่แนะนำ:** F-000 → F-001 → F-002 → F-010 → F-011 → F-020 → F-021 จากนั้นจึงพัฒนา Settings Storage และ Launcher เพื่อให้เห็น Overlay ที่เรียกใช้ได้จริงเร็วที่สุด โดยยังคงมี Test และ GitHub Update หลังทุก Feature

