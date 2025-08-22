import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-invalid-url',
  imports: [],
  templateUrl: './invalid-url.html',
  styleUrl: './invalid-url.scss'
})
export class InvalidUrl {
  constructor(private router: Router) {}
  goto(){
    this.router.navigate(['/dashboard']);
  }
}
