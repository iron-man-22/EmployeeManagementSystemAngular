import { NgModule } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

@NgModule({})
export class IconsModule {
  constructor(
    private matIconRegistry: MatIconRegistry,
    private domSanitizer: DomSanitizer
  ) {
    // Register icon sets
    this.matIconRegistry.setDefaultFontSetClass('material-icons-outlined');
    
    // Register custom icon sets if needed
    this.matIconRegistry.registerFontClassAlias('material-icons-outlined');
    this.matIconRegistry.registerFontClassAlias('material-symbols-outlined');
  }
}
