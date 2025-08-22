import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { EmployeeService } from '../../services/employee.service';
import { DepartmentService } from '../../services/department.service';
import { Employee } from '../../interfaces/employee.interface';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatListModule],
  template: `
    <div class="dashboard-container">
      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>people</mat-icon>
            </div>
            <div class="stat-details">
              <div class="stat-value">{{totalEmployees}}</div>
              <div class="stat-label">Total Employees</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>business</mat-icon>
            </div>
            <div class="stat-details">
              <div class="stat-value">{{totalDepartments}}</div>
              <div class="stat-label">Departments</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="stat-details">
              <div class="stat-value">{{activeEmployees}}</div>
              <div class="stat-label">Active Employees</div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-card class="recent-employees">
        <mat-card-header>
          <mat-card-title>Recent Employees</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-list>
            <mat-list-item *ngFor="let employee of recentEmployees">
              <mat-icon matListItemIcon>person</mat-icon>
              <div matListItemTitle>{{employee.firstName}} {{employee.lastName}}</div>
              <div matListItemLine>{{employee.email}}</div>
            </mat-list-item>
          </mat-list>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
      }

      .stat-card {
        mat-card-content {
          display: flex;
          align-items: center;
          padding: 20px;

          .stat-icon {
            background-color: #1976d2;
            color: white;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 20px;

            mat-icon {
              font-size: 30px;
              width: 30px;
              height: 30px;
          
            }
          }

          .stat-details {
            .stat-value {
              font-size: 2em;
              font-weight: bold;
              color: #333;
            }

            .stat-label {
              color: #666;
              font-size: 1.1em;
            }
          }
        }
      }

      .recent-employees {
        margin-top: 20px;

        mat-card-header {
          margin-bottom: 16px;
        }

        mat-list-item {
          height: 72px;
          margin-bottom: 8px;
        }
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  totalEmployees = 0;
  totalDepartments = 0;
  activeEmployees = 0;
  recentEmployees: Employee[] = [];

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    // Load employees data
    this.employeeService.getEmployees().subscribe({
      next: (employees) => {
        this.totalEmployees = employees.length;
        this.activeEmployees = employees.filter(emp => emp.isActive).length;
        this.recentEmployees = employees
          .sort((a, b) => new Date(b.hireDate).getTime() - new Date(a.hireDate).getTime())
          .slice(0, 5);
      },
      error: (error) => console.error('Error loading employees:', error)
    });

    // Load departments count
    this.departmentService.getDepartments().subscribe({
      next: (departments) => {
        this.totalDepartments = departments.length;
      },
      error: (error) => console.error('Error loading departments:', error)
    });
  }
}
