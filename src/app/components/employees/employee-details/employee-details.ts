// import { HttpErrorResponse } from '@angular/common/module.d';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Department } from '@app/interfaces/department.interface';
import { Employee } from '@app/interfaces/employee.interface';
import { DepartmentService } from '@app/services/department.service';
import { EmployeeService } from '@app/services/employee.service';

@Component({
  selector: 'app-employee-details',
  imports: [CommonModule,RouterModule],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.scss'
})
export class EmployeeDetails {
  employee: Employee | null = null;
  department: Department | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';
  employeeId: number = 0;
  emails:string[]=[];
  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private route: ActivatedRoute,
    private router: Router,
    
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.employeeId = +params['id'];
        this.loadEmployeeDetails();
      } else {
        this.errorMessage = 'Employee ID not provided';
        this.isLoading = false;
      }
    });

  }



  loadEmployeeDetails(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService. getEmployee(this.employeeId).subscribe({
      next: (employee: Employee) => {
        this.employee = employee;
        if (employee.departmentId) {
          this.loadDepartmentDetails(employee.departmentId);
        } else {
          this.isLoading = false;
        }
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error loading employee details:', error);
        this.errorMessage = 'Failed to load employee details. Please try again.';
        this.isLoading = false;
      }
    });
  }

  loadDepartmentDetails(departmentId: number): void {
    this.departmentService. getDepartment(departmentId).subscribe({
      next: (department: Department) => {
        this.department = department;
        this.isLoading = false;
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error loading department details:', error);
        // Don't show error for department, just continue without it
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigateByUrl('/employees');
  }

  editEmployee(): void {
    this.router.navigate(['/employees/edit'], { 
      queryParams: { id: this.employeeId } 
    });
  }

  deleteEmployee(): void {
    if (!this.employee) return;

    const confirmMessage = `Are you sure you want to delete ${this.employee.firstName} ${this.employee.lastName}?`;
    
    if (confirm(confirmMessage)) {
      this.employeeService.deleteEmployee(this.employeeId).subscribe({
        next: () => {
          // Navigate back to employee list after successful deletion
          this.router.navigate(['/employees']);
        },
        error: (error: HttpErrorResponse) => {
          console.error('Error deleting employee:', error);
          this.errorMessage = 'Failed to delete employee. Please try again.';
        }
      });
    }
  }

  getStatusClass(): string {
    return this.employee?.isActive ? 'status-active' : 'status-inactive';
  }

  getStatusText(): string {
    return this.employee?.isActive ? 'Active' : 'Inactive';
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salary);
  }

  getFullName(): string {
    if (!this.employee) return '';
    return `${this.employee.firstName} ${this.employee.lastName}`;
  }

  getDepartmentName(): string {
    return this.department?.departmentName || 'Unknown Department';
  }

}
