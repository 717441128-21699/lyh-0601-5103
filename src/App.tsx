import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import HomePage from "@/pages/HomePage";
import VisitorAppointment from "@/pages/VisitorAppointment";
import AppointmentSuccess from "@/pages/AppointmentSuccess";
import CheckinTerminal from "@/pages/CheckinTerminal";
import EmployeeSchedule from "@/pages/EmployeeSchedule";
import EmployeeNotifications from "@/pages/EmployeeNotifications";
import AdminLayout from "@/components/layout/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import AppointmentList from "@/pages/admin/AppointmentList";
import CheckinConsole from "@/pages/admin/CheckinConsole";
import BlacklistPage from "@/pages/admin/BlacklistPage";
import AlertWorkOrders from "@/pages/admin/AlertWorkOrders";
import DailyReport from "@/pages/admin/DailyReport";
import MonthlyReport from "@/pages/admin/MonthlyReport";
import HistoryRecords from "@/pages/admin/HistoryRecords";
import EmployeeManagement from "@/pages/admin/EmployeeManagement";
import { seedDatabase } from "@/services/database";
import { schedulerService } from "@/services/schedulerService";

export default function App() {
  useEffect(() => {
    seedDatabase();
    schedulerService.ensureDailyReportsGenerated();
    schedulerService.ensureMonthlyReportGenerated();
    const stopScheduler = schedulerService.startScheduledTasks();
    return () => stopScheduler();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/appointment" element={<VisitorAppointment />} />
        <Route path="/appointment/success/:id" element={<AppointmentSuccess />} />
        <Route path="/checkin" element={<CheckinTerminal />} />
        <Route path="/employee/schedule" element={<EmployeeSchedule />} />
        <Route path="/employee/notifications" element={<EmployeeNotifications />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="appointments" element={<AppointmentList />} />
          <Route path="checkin" element={<CheckinConsole />} />
          <Route path="security/blacklist" element={<BlacklistPage />} />
          <Route path="security/alerts" element={<AlertWorkOrders />} />
          <Route path="reports/daily" element={<DailyReport />} />
          <Route path="reports/monthly" element={<MonthlyReport />} />
          <Route path="history" element={<HistoryRecords />} />
          <Route path="employees" element={<EmployeeManagement />} />
        </Route>

        <Route path="*" element={<HomePage />} />
      </Routes>
    </Router>
  );
}
