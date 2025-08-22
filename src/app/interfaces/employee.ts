export interface Employee {
    employeeId?: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    departmentId: number;
    salary: number;
    hireDate: Date;
    isActive: boolean;
}
