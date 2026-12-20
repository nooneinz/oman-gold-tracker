import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { HeroComponent } from './components/hero/hero.component';
import { PriceCardsComponent } from './components/price-cards/price-cards.component';
import { PriceCardComponent } from './components/price-card/price-card.component';
import { CalculatorComponent } from './components/calculator/calculator.component';
import { ChartComponent } from './components/chart/chart.component';
import { HistoryTableComponent } from './components/history-table/history-table.component';
import { FooterComponent } from './components/footer/footer.component';
import { LogoComponent } from './components/logo/logo.component';
import { SharedModule } from './shared/shared.module';
import { AccessibilityModule } from './features/accessibility/accessibility.module';
import { CountUpDirective } from './core/count-up.directive';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    HeroComponent,
    PriceCardsComponent,
    PriceCardComponent,
    CalculatorComponent,
    ChartComponent,
    HistoryTableComponent,
    FooterComponent,
    LogoComponent,
    CountUpDirective
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    SharedModule,
    AccessibilityModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
