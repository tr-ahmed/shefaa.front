import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shefaa-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="inline-flex items-center justify-center shrink-0 select-none overflow-hidden transition-all duration-200"
      [style.width.px]="pixelSize"
      [style.height.px]="pixelSize"
      [ngClass]="containerClass">
      <img
        src="assets/images/shefaa-logo.png"
        alt="Shefaa"
        [style.width.px]="imgSize"
        [style.height.px]="imgSize"
        class="object-contain block select-none pointer-events-none"
        draggable="false" />
    </div>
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
      case 'md': return 44;
      case 'lg': return 54;
      case 'xl': return 70;
    }
  }

  get imgSize(): number {
    return Math.round(this.pixelSize * 0.84);
  }

  get containerClass(): string {
    const radius = this.size === 'lg' || this.size === 'xl' ? 'rounded-2xl' : 'rounded-xl';
    if (this.variant === 'light') {
      return `${radius} bg-white/95 border border-white/40 ${this.shadow ? 'shadow-[0_6px_16px_-4px_rgba(0,0,0,0.22)]' : ''}`;
    }
    return `${radius} bg-white dark:bg-white/95 border border-[#009A66]/15 dark:border-[#009A66]/35 ${this.shadow ? 'shadow-[0_6px_16px_-6px_rgba(6,95,70,0.22)]' : ''}`;
  }
}
