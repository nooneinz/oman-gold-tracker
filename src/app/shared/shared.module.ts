import { NgModule } from '@angular/core';
import { TranslatePipe } from '../core/translate.pipe';

/** Things every feature module needs (currently the translation pipe). */
@NgModule({
  declarations: [TranslatePipe],
  exports: [TranslatePipe]
})
export class SharedModule {}
