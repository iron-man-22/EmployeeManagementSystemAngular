import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Department } from '../../../interfaces/department.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { DepartmentService } from '../../../services/department.service';

@Component({
  selector: 'app-department-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule
  ],
  templateUrl: './department-form.html',
  styleUrls: ['./department-form.scss']
})
export class DepartmentFormComponent implements OnInit {
  departmentForm: FormGroup;
  isEditing = false;
  loading = false;
  departmentId?: number;

  constructor(
    private fb: FormBuilder,
    private departmentService: DepartmentService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.departmentForm = this.createForm();
  }

  ngOnInit(): void {
    this.checkForEditMode();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      departmentName: ['', Validators.required],
      description: ['']
    });
  }

  private checkForEditMode(): void {
    const id = this.route.snapshot.queryParams['id'];
    if (id) {
      this.isEditing = true;
      this.departmentId = +id;
      this.loadDepartment(this.departmentId);
    }
  }

  private loadDepartment(id: number): void {
    this.departmentService.getDepartment(id).subscribe({
      next: (department: Department) => {
        this.departmentForm.patchValue({
          departmentName: department.departmentName,
          description: department.description
        });
      },
      error: (error: HttpErrorResponse) => console.error('Error loading department:', error)
    });
  }

  onSubmit(): void {
    if (this.departmentForm.invalid || this.loading) return;

    this.loading = true;
    const departmentData: Department = {
      ...this.departmentForm.value,
      departmentId: this.isEditing ? this.departmentId : undefined
    };

    const request = this.isEditing && this.departmentId
      ? this.departmentService.updateDepartment(this.departmentId, departmentData)
      : this.departmentService.createDepartment(departmentData);

    request.subscribe({
      next: () => {
        this.router.navigate(['/departments']);
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error saving department:', error);
        this.loading = false;
      }
    });
  }
}