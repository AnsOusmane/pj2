import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { EnRedactionComponent } from '../shared/en-redaction/en-redaction';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-maintenance',
  standalone: true,
  imports: [EnRedactionComponent],
  templateUrl: './maintenance.html',
})
export class MaintenanceComponent {
  private readonly router = inject(Router);
  currentYear = new Date().getFullYear();

  goHome(): void {
    this.router.navigate(['/']);
  }
}
