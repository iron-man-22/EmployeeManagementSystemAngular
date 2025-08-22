import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Employee } from '../../../interfaces/employee.interface';
import { Department } from '../../../interfaces/department.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { EmployeeService } from '../../../services/employee.service';
import { DepartmentService } from '../../../services/department.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule
  ],
  templateUrl: './employee-form.html',
  styleUrls: ['./employee-form.scss']
})
export class EmployeeFormComponent implements OnInit {
  employeeForm!: FormGroup;
  departments: Department[] = [];
  isEditing = false;
  loading = false;
  employeeId?: number;
  emails: string[] = [];
  numberss:string[]=[]; // To store emails for validation
  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.employeeForm = this.createForm();
    this.loadDepartments();
    this.checkForEditMode();
        this.loadEmployees();
       
  }

  private createForm(): FormGroup {
    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];
    
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['',[Validators.pattern("^[0-9]{10}$")]],
      departmentId: ['', Validators.required],
      salary: ['', [Validators.required, Validators.min(1), this.numberValidator]],
      hireDate: [today, Validators.required],
      isActive: [true]
    });
  }

    loadEmployees(): void {
     this.employeeService.getEmployees().subscribe({
      next: (employees: Employee[]) => {
      this.emails = employees.map(emp => emp.email); 
      this.numberss=employees.map(emp => emp.phone); 
      console.log(this.emails);
      console.log(this.numberss);
  }
});
    }
  numberValidator(control: AbstractControl) {
  const value = control.value;
  if (value && !/^\d+$/.test(value)) {
    return { notNumber: true };
  }
  return null;
}
onlyNumbers(event: KeyboardEvent): boolean {
  const charCode = event.charCode;
  // Allow only digits (0–9)
  if (charCode >= 48 && charCode <= 57) {
    return true;
  }
  return false;
}
  private loadDepartments(): void {
    this.departmentService.getDepartments().subscribe({
      next: (departments: Department[]) => {
        this.departments = departments;
      },
      error: (error: HttpErrorResponse) => console.error('Error loading departments:', error)
    });
  }

  private getDefaultHireDate(): Date {
    return new Date();
  }

  private checkForEditMode(): void {
    const id = this.route.snapshot.queryParams['id'];
    if (id) {
      this.isEditing = true;
      this.employeeId = +id;
      this.loadEmployee(this.employeeId);
    }
  }

  private loadEmployee(id: number): void {
    this.employeeService.getEmployee(id).subscribe({
      next: (employee: Employee) => {
        const hireDate = employee.hireDate ? new Date(employee.hireDate).toISOString().split('T')[0] : '';
        this.employeeForm.patchValue({
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          phone: employee.phone || '',
          departmentId: employee.departmentId,
          salary: employee.salary,
          hireDate: hireDate,
          isActive: employee.isActive
        });
      },
      error: (error: HttpErrorResponse) => console.error('Error loading employee:', error)
    });
  }

  allowOnlyNumbers(event: KeyboardEvent) {
  const charCode = event.which ? event.which : event.keyCode;
  // Allow only numbers (0-9)
  if (charCode < 48 || charCode > 57) {
    event.preventDefault();
  }
}
  errMessage='';
  
  isMailExist():boolean{
    const formValue = this.employeeForm.value;
    const email=formValue.email;
    const emailExistss=this.emails.includes(email);  
      if (emailExistss) {
        
          this.errMessage="Email already exists!";   
          this.employeeForm.setErrors({ formInvalid: true });
        
      }     
    return  emailExistss   
  }

  
  

  onSubmit(): void {
  if (this.employeeForm.invalid || this.loading) return;

  const formValue = this.employeeForm.value;
 
  this.saveEmployee(formValue);
}

private saveEmployee(formValue: any): void {
  this.loading = true;

  const employeeData: Employee = {
    ...formValue,
    employeeId: this.isEditing ? this.employeeId : undefined,
    salary: parseFloat(formValue.salary),
    hireDate: formValue.hireDate ? new Date(formValue.hireDate).toISOString() : new Date().toISOString(),
    phone: formValue.phone || ''
  };

  const request = this.isEditing && this.employeeId
    ? this.employeeService.updateEmployee(this.employeeId, employeeData)
    : this.employeeService.createEmployee(employeeData);

  request.subscribe({
    next: () => {
      this.router.navigate(['/employees']);
    },
    error: (error: HttpErrorResponse) => {
      console.error('Error saving employee:', error);
      this.loading = false;
    }
  });
}

}