import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../shared/shared.module';
import { A11yShellComponent } from './shell/a11y-shell.component';
import { SettingsPageComponent } from './settings-page/settings-page.component';
import { A11yIconComponent } from './ui/a11y-icon.component';
import { SettingGroupComponent } from './ui/setting-group.component';
import { SettingNavComponent } from './ui/setting-nav.component';
import { SettingSwitchComponent } from './ui/setting-switch.component';
import { SettingStepperComponent } from './ui/setting-stepper.component';
import { SettingChoiceComponent } from './ui/setting-choice.component';
import { SettingSliderComponent } from './ui/setting-slider.component';
import { SettingSelectComponent } from './ui/setting-select.component';

/**
 * Everything accessibility: the settings pages, the reader mode and its services.
 * The app only needs `<app-a11y-shell>` once and `A11yUiService.open()` to show the settings.
 */
@NgModule({
  declarations: [
    A11yShellComponent, SettingsPageComponent, A11yIconComponent,
    SettingGroupComponent, SettingNavComponent, SettingSwitchComponent, SettingStepperComponent,
    SettingChoiceComponent, SettingSliderComponent, SettingSelectComponent
  ],
  imports: [CommonModule, SharedModule],
  exports: [A11yShellComponent]
})
export class AccessibilityModule {}
