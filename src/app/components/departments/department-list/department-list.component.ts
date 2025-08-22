import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Department } from '../../../interfaces/department.interface';
import { Employee } from '../../../interfaces/employee.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { DepartmentService } from '../../../services/department.service';
import { EmployeeService } from '../../../services/employee.service';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule
  ],
  templateUrl: './department-list.html',
  styleUrls: ['./department-list.scss']
})
export class DepartmentListComponent implements OnInit {
  displayedColumns: string[] = ['departmentId', 'departmentName', 'description', 'employeeCount', 'actions'];
  allData: Department[] = [];
  filteredData: Department[] = [];
  paginatedData: Department[] = [];
  
  // Pagination properties
  currentPage: number = 0;
  pageSize: number = 10;
  
  // Sorting properties
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Store employees data
  private employees: Employee[] = [];
  private departmentEmployeeCounts: Map<number, number> = new Map();

  constructor(
    private departmentService: DepartmentService,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadData();

  }

  loadData(): void {
    // Load departments
    this.departmentService.getDepartments().subscribe({
      next: (departments: Department[]) => {
        this.allData = departments;
        this.filteredData = [...departments];
        this.updatePaginatedData();
      },
      error: (error: HttpErrorResponse) => console.error('Error loading departments:', error)
    });

    // Load employees and calculate counts
    this.employeeService.getEmployees().subscribe({
      next: (employees: Employee[]) => {
        this.employees = employees;
        this.updateEmployeeCounts();
      },
      error: (error: HttpErrorResponse) => console.error('Error loading employees:', error)
    });
  }

  private updateEmployeeCounts(): void {
    // Clear existing counts
    this.departmentEmployeeCounts.clear();
    
    // Count employees per department
    this.employees.forEach(employee => {
      if (employee.departmentId) {
        const currentCount = this.departmentEmployeeCounts.get(employee.departmentId) || 0;
        this.departmentEmployeeCounts.set(employee.departmentId, currentCount + 1);
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    const filter = filterValue.trim().toLowerCase();
    
    if (filter) {
      this.filteredData = this.allData.filter(dept => 
        dept.departmentName.toLowerCase().includes(filter) ||
        dept.description?.toLowerCase().includes(filter)
      );
    } else {
      this.filteredData = [...this.allData];
    }
    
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

      if (column === 'employeeCount') {
        valueA = this.getEmployeeCount(a.departmentId);
        valueB = this.getEmployeeCount(b.departmentId);
      } else {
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

  getEmployeeCount(departmentId: any): number {
    return this.departmentEmployeeCounts.get(departmentId) || 0;
  }

  deleteDepartment(department: Department): void {
    if (confirm(`Are you sure you want to delete ${department.departmentName}?`)) {
      this.departmentService.deleteDepartment(department.departmentId!).subscribe({
        next: () => {
          this.loadData();
        },
        error: (error: HttpErrorResponse) => console.error('Error deleting department:', error)
      });
    }
  }
}