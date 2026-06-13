## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React 18)"
        A1["访客预约门户"]
        A2["管理后台控制台"]
        A3["签到终端页面"]
        A4["员工日程中心"]
    end
    subgraph "服务层 (Mock API + State Management)"
        B1["预约服务模块"]
        B2["签到服务模块"]
        B3["安全风控模块"]
        B4["报表统计模块"]
        B5["通知服务模块"]
        B6["二维码服务模块"]
    end
    subgraph "数据层 (LocalStorage + Mock JSON)"
        C1["访客预约数据"]
        C2["签到记录数据"]
        C3["黑名单数据"]
        C4["告警工单数据"]
        C5["部门员工数据"]
        C6["报表统计数据"]
    end
    subgraph "外部服务集成"
        D1["二维码生成 (qrcode.react)"]
        D2["图表可视化 (ECharts)"]
        D3["Excel导出 (xlsx)"]
        D4["PDF导出 (jsPDF)"]
        D5["扫码识别 (html5-qrcode)"]
    end
    A1 --> B1
    A1 --> B6
    A2 --> B1
    A2 --> B2
    A2 --> B3
    A2 --> B4
    A3 --> B2
    A3 --> B3
    A4 --> B5
    B1 --> C1
    B1 --> C5
    B2 --> C2
    B2 --> C5
    B3 --> C3
    B3 --> C4
    B4 --> C1
    B4 --> C2
    B4 --> C6
    B5 --> C5
    B6 --> D1
    B2 --> D5
    B4 --> D2
    B4 --> D3
    B4 --> D4
```

## 2. 技术说明

- 前端框架：React@18 + TypeScript
- 构建工具：Vite@5
- 样式方案：TailwindCSS@3 + PostCSS
- 状态管理：Zustand（轻量级状态管理）
- 路由管理：React Router v6
- UI组件库：Headless UI（无样式组件）+ Lucide React（图标）
- 数据持久化：LocalStorage + Mock 数据
- 二维码生成：qrcode.react
- 扫码识别：html5-qrcode
- 图表可视化：echarts + echarts-for-react
- Excel导出：xlsx (SheetJS)
- PDF导出：jspdf + jspdf-autotable
- 日期处理：dayjs

## 3. 路由定义

| 路由 | 页面 | 访问权限 |
|-------|------|----------|
| `/` | 访客预约主页 | 公开 |
| `/appointment/success/:id` | 预约成功/二维码页 | 公开 |
| `/checkin` | 签到终端（扫码签到） | 前台/公开终端 |
| `/admin` | 管理后台首页/数据概览 | 管理员/前台/安保 |
| `/admin/appointments` | 预约管理列表 | 管理员/前台 |
| `/admin/checkin` | 今日签到控制台 | 管理员/前台 |
| `/admin/security/blacklist` | 黑名单管理 | 管理员/安保 |
| `/admin/security/alerts` | 告警工单中心 | 管理员/安保 |
| `/admin/reports/daily` | 日报看板 | 管理员 |
| `/admin/reports/monthly` | 月度分析报告 | 管理员 |
| `/admin/history` | 历史记录查询 | 管理员/前台 |
| `/admin/employees` | 员工/部门管理 | 管理员 |
| `/employee/schedule` | 员工日程中心 | 内部员工 |
| `/employee/notifications` | 员工通知中心 | 内部员工 |

## 4. API/服务层定义（Mock接口模拟）

```typescript
// 访客预约服务
interface AppointmentService {
  createAppointment(data: CreateAppointmentDTO): Promise<Appointment>;
  checkScheduleConflict(employeeId: string, date: string, timeSlot: string): Promise<ConflictResult>;
  getAlternativeSlots(employeeId: string, date: string): Promise<TimeSlot[]>;
  getAppointmentById(id: string): Promise<Appointment | null>;
  getAppointmentByQRCode(qrCode: string): Promise<Appointment | null>;
  cancelAppointment(id: string): Promise<void>;
  listAppointments(filters: AppointmentFilter): Promise<PagedResult<Appointment>>;
}

// 签到服务
interface CheckinService {
  checkinByQRCode(qrCode: string): Promise<CheckinResult>;
  manualCheckin(appointmentId: string): Promise<CheckinResult>;
  getTodayCheckins(): Promise<Appointment[]>;
  autoReleaseExpired(): Promise<number>; // 定时任务：释放超时未签到
  getCheckinStats(date?: string): Promise<CheckinStats>;
}

// 安全风控服务
interface SecurityService {
  checkBlacklist(visitorName: string, idCard?: string, phone?: string): Promise<BlacklistMatch | null>;
  createAlertWorkOrder(data: AlertWorkOrderDTO): Promise<AlertWorkOrder>;
  listBlacklist(filters: BlacklistFilter): Promise<PagedResult<BlacklistItem>>;
  addToBlacklist(item: BlacklistItemDTO): Promise<BlacklistItem>;
  removeFromBlacklist(id: string): Promise<void>;
  listAlertWorkOrders(filters?: AlertFilter): Promise<PagedResult<AlertWorkOrder>>;
  assignWorkOrder(id: string, assigneeId: string): Promise<void>;
  updateWorkOrderStatus(id: string, status: WorkOrderStatus): Promise<void>;
}

// 报表统计服务
interface ReportService {
  generateDailyReport(date: string): Promise<DailyReport>;
  generateMonthlyReport(year: number, month: number): Promise<MonthlyReport>;
  getDepartmentReceptionStats(dateRange: DateRange): Promise<DepartmentStats[]>;
  getVisitorTrend(dateRange: DateRange): Promise<TrendDataPoint[]>;
  getPeakHourStats(date?: string): Promise<PeakHourData[]>;
  getRepeatVisitorRate(month: string): Promise<number>;
  exportDailyReportPDF(report: DailyReport): Promise<Blob>;
  exportDailyReportExcel(report: DailyReport): Promise<Blob>;
}

// 历史查询服务
interface HistoryService {
  searchRecords(query: HistoryQuery): Promise<PagedResult<VisitorRecord>>;
  batchExport(ids: string[], format: 'excel' | 'pdf'): Promise<Blob>;
  exportAll(query: HistoryQuery, format: 'excel' | 'pdf'): Promise<Blob>;
}

// 数据类型
interface Appointment {
  id: string;
  qrCode: string;
  visitorName: string;
  visitorPhone: string;
  visitorCompany: string;
  visitorIdCard?: string;
  purpose: string;
  employeeId: string;
  employeeName: string;
  departmentId: string;
  departmentName: string;
  appointmentDate: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled' | 'expired' | 'rejected';
  checkinTime?: string;
  checkoutTime?: string;
  createdAt: string;
}
```

## 5. 前端服务分层架构图

```mermaid
graph TD
    subgraph "UI 组件层"
        U1["页面组件 (Pages)"]
        U2["业务组件 (Components)"]
        U3["通用组件 (UI Kit)"]
    end
    subgraph "状态管理层 (Zustand)"
        Z1["预约状态 Store"]
        Z2["签到状态 Store"]
        Z3["安全状态 Store"]
        Z4["报表状态 Store"]
        Z5["用户状态 Store"]
    end
    subgraph "服务层 (Services)"
        S1["AppointmentService"]
        S2["CheckinService"]
        S3["SecurityService"]
        S4["ReportService"]
        S5["NotificationService"]
    end
    subgraph "数据访问层"
        D1["Mock API 适配器"]
        D2["LocalStorage 持久化"]
        D3["Mock 数据种子"]
    end
    U1 --> U2
    U2 --> U3
    U1 --> Z1
    U1 --> Z2
    U1 --> Z3
    U1 --> Z4
    U1 --> Z5
    Z1 --> S1
    Z2 --> S2
    Z3 --> S3
    Z4 --> S4
    Z5 --> S5
    S1 --> D1
    S2 --> D1
    S3 --> D1
    S4 --> D1
    S5 --> D1
    D1 --> D2
    D1 --> D3
```

## 6. 数据模型

### 6.1 实体关系图

```mermaid
erDiagram
    DEPARTMENT ||--o{ EMPLOYEE : "拥有"
    EMPLOYEE ||--o{ APPOINTMENT : "受访"
    EMPLOYEE ||--o{ SCHEDULE : "日程"
    APPOINTMENT ||--o| CHECKIN_RECORD : "签到"
    APPOINTMENT }o--o| BLACKLIST : "比对"
    BLACKLIST ||--o{ ALERT_WORK_ORDER : "触发"
    ALERT_WORK_ORDER }o--|| EMPLOYEE : "分派安保"
    APPOINTMENT }o--|| DEPARTMENT : "所属部门"
    VISITOR_HISTORY }o--|| APPOINTMENT : "基于"
    DAILY_REPORT ||--o{ APPOINTMENT : "统计"
    MONTHLY_REPORT ||--o{ DAILY_REPORT : "汇总"

    DEPARTMENT {
        string id PK
        string name
        string parent_id FK
    }
    EMPLOYEE {
        string id PK
        string name
        string department_id FK
        string role
        string phone
    }
    SCHEDULE {
        string id PK
        string employee_id FK
        string date
        string time_slot
        string status
    }
    APPOINTMENT {
        string id PK
        string qr_code
        string visitor_name
        string visitor_phone
        string visitor_company
        string employee_id FK
        string department_id FK
        string appointment_date
        string time_slot
        string status
        datetime checkin_time
    }
    CHECKIN_RECORD {
        string id PK
        string appointment_id FK
        datetime checkin_time
        string checkin_method
    }
    BLACKLIST {
        string id PK
        string visitor_name
        string id_card
        string phone
        string risk_level
        string reason
    }
    ALERT_WORK_ORDER {
        string id PK
        string blacklist_id FK
        string appointment_id FK
        string assignee_id FK
        string status
        datetime created_at
    }
    DAILY_REPORT {
        string id PK
        string report_date
        int total_visitors
        int checked_in_count
        int expired_count
        json department_stats
        json trend_data
    }
    MONTHLY_REPORT {
        string id PK
        int year
        int month
        int total_visitors
        float repeat_visitor_rate
        int alert_count
        json peak_hours
    }
```

### 6.2 初始化 Mock 数据结构

系统将预置以下 Mock 数据：
- 5 个部门（技术部、市场部、行政部、财务部、人力资源部）
- 20 位员工，每个部门 3-5 人，含日程数据
- 50 条历史访客预约记录（最近 30 天）
- 10 条黑名单数据（含不同风险等级）
- 5 条告警工单历史记录
- 30 天的日报统计数据
