import { AfterViewInit, Component } from '@angular/core';
import { RevealService } from './core/reveal.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit {
  title = 'oman-gold-tracker';

  constructor(private readonly reveal: RevealService) {}

  /** Skip link: move focus to the main content without changing the URL. */
  skipToContent(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('main');
    main?.focus();
    main?.scrollIntoView();
  }

  ngAfterViewInit(): void {
    this.reveal.start();
  }
}
