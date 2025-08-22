import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Employee } from '../../../interfaces/employee.interface';
import { Department } from '../../../interfaces/department.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { EmployeeService } from '../../../services/employee.service';
import { DepartmentService } from '../../../services/department.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule
  ],
  templateUrl: './employee-list.html',
  styleUrls: ['./employee-list.scss']
})
export class EmployeeListComponent implements OnInit {
  displayedColumns: string[] = ['employeeId', 'name', 'email', 'department', 'status', 'actions'];
  allData: Employee[] = [];
  filteredData: Employee[] = [];
  paginatedData: Employee[] = [];
  departments: Department[] = [];
  selectedDepartment: string = '';
  
  // Pagination properties
  currentPage: number = 0;
  pageSize: number = 10;
  
  // Sorting properties
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Filter properties
  searchTerm: string = '';

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService
  ) {}

  ngOnInit(): void {
    // Set initial sort column and direction
    this.sortColumn = 'employeeId';
    this.sortDirection = 'desc';
    this.loadEmployees();
    this.loadDepartments();
  }

  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (employees: Employee[]) => {
        // Sort employees by ID in descending order (latest first)
        this.allData = employees.sort((a, b) => {
          return (b.employeeId || 0) - (a.employeeId || 0);
        });
        this.applyAllFilters();
      },
      error: (error: HttpErrorResponse) => console.error('Error loading employees:', error)
    });
  }

  loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (departments: Department[]) => {
        this.departments = departments;
      },
      error: (error: HttpErrorResponse) => console.error('Error loading departments:', error)
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchTerm = filterValue.trim().toLowerCase();
    this.applyAllFilters();
  }

  filterByDepartment(): void {
    this.applyAllFilters();
  }

  applyAllFilters(): void {
    let filtered = [...this.allData];

    // Apply search filter
    if (this.searchTerm) {
      filtered = filtered.filter(emp => 
        emp.firstName.toLowerCase().includes(this.searchTerm) ||
        emp.lastName.toLowerCase().includes(this.searchTerm) ||
        emp.email.toLowerCase().includes(this.searchTerm) ||
        this.getDepartmentName(emp.departmentId).toLowerCase().includes(this.searchTerm)
      );
    }

    // Apply department filter
    if (this.selectedDepartment) {
      filtered = filtered.filter(emp => 
        emp.departmentId.toString() === this.selectedDepartment
      );
    }

    this.filteredData = filtered;
    this.currentPage = 0;
    this.updatePaginatedData();
  }

  sort(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredData.sort((a, b) => {
      let valueA: any;
      let valueB: any;

      switch (column) {
        case 'name':
          valueA = `${a.firstName.toLowerCase()} ${a.lastName.toLowerCase()}`;
          valueB = `${b.firstName.toLowerCase()} ${b.lastName.toLowerCase()}`;
          break;
        case 'department':
          valueA = this.getDepartmentName(a.departmentId);
          valueB = this.getDepartmentName(b.departmentId);
          break;
        case 'status':
          valueA = a.isActive ? 'Active' : 'Inactive';
          valueB = b.isActive ? 'Active' : 'Inactive';
          break;
        case 'salary':
         valueA = a.salary ? Number(a.salary.toString().trim()) : 0;
          valueB = b.salary ? Number(b.salary.toString().trim()) : 0;
          break;
        default:
          valueA = (a as any)[column];
          valueB = (b as any)[column];
      }

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    this.updatePaginatedData();
  }

  getSortDirection(column: string): string {
    if (this.sortColumn !== column) return '↕️';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  updatePaginatedData(): void {
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
  }

  nextPage(): void {
    if (this.currentPage < this.getTotalPages() - 1) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 0;
    this.updatePaginatedData();
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize);
  }

  getStartIndex(): number {
    return this.currentPage * this.pageSize;
  }

  getEndIndex(): number {
    return Math.min(this.getStartIndex() + this.pageSize, this.filteredData.length);
  }

  getDepartmentName(departmentId: number): string {
    const department = this.departments.find(d => d.departmentId === departmentId);
    return department ? department.departmentName : 'Unknown';
  }

  deleteEmployee(employee: Employee): void {
    if (confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
      this.employeeService.deleteEmployee(employee.employeeId!).subscribe({
        next: () => {
          this.loadEmployees();
        },
        error: (error: HttpErrorResponse) => console.error('Error deleting employee:', error)
      });
    }
  }
}