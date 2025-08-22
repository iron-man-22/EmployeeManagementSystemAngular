import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'employees',
        loadComponent: () => import('./components/employees/employee-list/employee-list.component')
          .then(m => m.EmployeeListComponent)
      },
      {
        path:'employees/details',
        loadComponent: () => import('./components/employees/employee-details/employee-details')
        .then(m=>m.EmployeeDetails)
      },
      {
        path: 'employees/add',
        loadComponent: () => import('./components/employees/employee-form/employee-form.component')
          .then(m => m.EmployeeFormComponent)
      },
      {
        path: 'employees/edit',
        loadComponent: () => import('./components/employees/employee-form/employee-form.component')
          .then(m => m.EmployeeFormComponent)
      },
      {
        path: 'departments',
        loadComponent: () => import('./components/departments/department-list/department-list.component')
          .then(m => m.DepartmentListComponent)
      },
      {
        path: 'departments/add',
        loadComponent: () => import('./components/departments/department-form/department-form.component')
          .then(m => m.DepartmentFormComponent)
      },
      {
        path: 'departments/edit',
        loadComponent: () => import('./components/departments/department-form/department-form.component')
          .then(m => m.DepartmentFormComponent)
      },
      {
        path: '**',
        loadComponent:()=>import('./invalid-url/invalid-url').then(m=>m.InvalidUrl)
      }
     
    ]
  }
];
