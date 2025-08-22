export interface Employee {
    employeeId?: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    departmentId: number;
    department?: any;
    salary: number;
    hireDate: string | Date;
    isActive: boolean;
}
