import { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  User,
  Phone,
  Mail,
  Briefcase,
  Search,
  ChevronRight,
} from 'lucide-react';
import { getDepartments, getEmployees, getAppointments } from '@/services/database';
import type { Department, Employee, Appointment } from '@/types';

export default function EmployeeManagement() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    setDepartments(getDepartments());
    setEmployees(getEmployees());
    setAppointments(getAppointments());
  }, []);

  const filteredEmployees = employees.filter((e) => {
    const matchDept = !selectedDept || e.departmentId === selectedDept;
    const matchKeyword =
      !searchKeyword ||
      e.name.includes(searchKeyword) ||
      e.position.includes(searchKeyword) ||
      e.email.includes(searchKeyword);
    return matchDept && matchKeyword;
  });

  const deptEmployeeCount = (deptId: string) =>
    employees.filter((e) => e.departmentId === deptId).length;

  const deptVisitorCount = (deptId: string) =>
    appointments.filter((a) => a.departmentId === deptId).length;

  const employeeVisitorCount = (empId: string) =>
    appointments.filter((a) => a.employeeId === empId).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-700 dark:text-white">员工 / 部门管理</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-160px)] min-h-[600px]">
        <div className="card overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 dark:border-primary-700">
            <h3 className="font-semibold flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary-600" />
              部门列表
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <div
              className={`px-4 py-3 cursor-pointer border-l-4 transition-colors ${
                !selectedDept
                  ? 'bg-primary-50 dark:bg-primary-700 border-primary-600 text-primary-700 dark:text-white'
                  : 'hover:bg-gray-50 dark:hover:bg-primary-800 border-transparent'
              }`}
              onClick={() => {
                setSelectedDept('');
                setSelectedEmployee(null);
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">全部部门</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {employees.length}人
                </span>
              </div>
            </div>
            {departments.map((dept) => (
              <div
                key={dept.id}
                className={`px-4 py-3 cursor-pointer border-l-4 transition-colors ${
                  selectedDept === dept.id
                    ? 'bg-primary-50 dark:bg-primary-700 border-primary-600 text-primary-700 dark:text-white'
                    : 'hover:bg-gray-50 dark:hover:bg-primary-800 border-transparent'
                }`}
                onClick={() => {
                  setSelectedDept(dept.id);
                  setSelectedEmployee(null);
                }}
              >
                <div className="font-medium">{dept.name}</div>
                <div className="flex items-center justify-between mt-1 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {deptEmployeeCount(dept.id)}人
                  </span>
                  <span>访客 {deptVisitorCount(dept.id)}次</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden flex flex-col lg:col-span-2">
          <div className="p-4 border-b border-gray-100 dark:border-primary-700">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-600" />
                员工列表
                {selectedDept && (
                  <span className="text-sm font-normal text-gray-500">
                    ({departments.find((d) => d.id === selectedDept)?.name})
                  </span>
                )}
              </h3>
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  className="input pl-9"
                  placeholder="搜索员工姓名/职位..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {filteredEmployees.length === 0 && (
              <div className="text-center py-12 text-gray-500">暂无匹配的员工</div>
            )}
            {filteredEmployees.map((emp) => (
              <div
                key={emp.id}
                className={`px-4 py-3 border-b border-gray-50 dark:border-primary-800 cursor-pointer transition-colors flex items-center gap-3 ${
                  selectedEmployee?.id === emp.id
                    ? 'bg-primary-50 dark:bg-primary-700'
                    : 'hover:bg-gray-50 dark:hover:bg-primary-800'
                }`}
                onClick={() => setSelectedEmployee(emp)}
              >
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {emp.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{emp.name}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{emp.position}</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                    {emp.departmentName}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-semibold text-primary-600 dark:text-primary-300">
                    {employeeVisitorCount(emp.id)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">访客数</div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 dark:border-primary-700">
            <h3 className="font-semibold flex items-center gap-2">
              <User className="w-5 h-5 text-primary-600" />
              员工详情
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
            {!selectedEmployee && (
              <div className="text-center py-12 text-gray-500">请选择一位员工查看详情</div>
            )}
            {selectedEmployee && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto rounded-full gradient-primary flex items-center justify-center text-white text-2xl font-bold">
                    {selectedEmployee.name.charAt(0)}
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{selectedEmployee.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedEmployee.position}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">所属部门</div>
                      <div className="text-sm font-medium">{selectedEmployee.departmentName}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Briefcase className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">职位</div>
                      <div className="text-sm font-medium">{selectedEmployee.position}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">联系电话</div>
                      <div className="text-sm font-medium">{selectedEmployee.phone}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">邮箱</div>
                      <div className="text-sm font-medium break-all">{selectedEmployee.email}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-primary-700">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-primary-50 dark:bg-primary-800 rounded-lg p-3">
                      <div className="text-2xl font-bold text-primary-600 dark:text-primary-300">
                        {employeeVisitorCount(selectedEmployee.id)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">总访客数</div>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-3">
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {
                          appointments.filter(
                            (a) =>
                              a.employeeId === selectedEmployee.id &&
                              (a.status === 'checked_in' || a.status === 'completed'),
                          ).length
                        }
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">已接待</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
