import { Component } from '@angular/core';
import { AccessibilityService } from './core/accessibility.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'oman-gold-tracker';

  // Instantiated here so the accessibility widget stays in sync with language/theme.
  constructor(_a11y: AccessibilityService) {}
}
