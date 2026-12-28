import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shefaa-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="inline-flex items-center justify-center shrink-0 select-none transition-transform duration-200"
      [style.width.px]="pixelSize"
      [style.height.px]="pixelSize">
      <img
        src="assets/images/shefaa-logo.png"
        alt="Shefaa"
        [style.width.px]="pixelSize"
        [style.height.px]="pixelSize"
        class="object-contain block select-none pointer-events-none"
        [ngClass]="imgClass"
        draggable="false" />
    </span>
  `
})
export class ShefaaLogoComponent {
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() variant: 'color' | 'light' = 'color';
  @Input() shadow = true;

  get pixelSize(): number {
    switch (this.size) {
      case 'xs': return 34;
      case 'sm': return 40;
      case 'md': return 46;
      case 'lg': return 56;
      case 'xl': return 76;
    }
  }

  get imgClass(): string {
    if (!this.shadow) return '';
    return this.variant === 'light'
      ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.55)]'
      : 'drop-shadow-[0_4px_10px_rgba(11,31,46,0.14)]';
  }
}
