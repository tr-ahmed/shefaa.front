import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shefaa-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="inline-flex items-center justify-center shrink-0 select-none transition-all duration-200"
      [style.width.px]="pixelSize"
      [style.height.px]="pixelSize"
      [ngClass]="containerClass">
      <svg
        [attr.width]="svgSize"
        [attr.height]="svgSize"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="block shrink-0"
        aria-hidden="true">
        <defs>
          <linearGradient [attr.id]="cyanId" x1="22" y1="54" x2="56" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" [attr.stop-color]="variant === 'light' ? '#38BDF8' : '#0284C7'"/>
            <stop offset="55%" [attr.stop-color]="variant === 'light' ? '#22D3EE' : '#00A8D6'"/>
            <stop offset="100%" [attr.stop-color]="variant === 'light' ? '#67E8F9' : '#00C4E6'"/>
          </linearGradient>
        </defs>

        <!-- Deep Midnight Navy half (Left arm + Top arm); auto-white on dark/light-variant -->
        <path
          d="M23.5 41.5 H14.5 C11.46 41.5 9 39.04 9 36 V28 C9 24.96 11.46 22.5 14.5 22.5 H23.5 V13.5 C23.5 10.46 25.96 8 29 8 H35 C38.04 8 40.5 10.46 40.5 13.5 V20.5"
          [ngClass]="variant === 'light' ? 'stroke-white' : 'stroke-[#0F2544] dark:stroke-white'"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"/>

        <!-- Vibrant Sky Cyan half (Bottom arm + Right arm) -->
        <path
          d="M23.5 44.5 V50.5 C23.5 53.54 25.96 56 29 56 H35 C38.04 56 40.5 53.54 40.5 50.5 V41.5 H49.5 C52.54 41.5 55 39.04 55 36 V29.5 C55 27.6 54.1 25.9 52.6 24.9"
          [attr.stroke]="'url(#' + cyanId + ')'"
          stroke-width="5"
          stroke-linecap="round"
          stroke-linejoin="round"/>

        <!-- Dynamic swooping Cyan Checkmark -->
        <path
          d="M22.5 31.2 C25.2 32.6 28.4 35.4 30.8 38.4 C35.5 30.5 44.2 22.2 55.8 18.2 C56.7 17.9 57.3 19.0 56.5 19.6 C46.8 25.8 39.2 33.8 33.4 43.2 C32.3 44.9 29.8 45.0 28.6 43.3 C26.6 40.3 24.4 36.8 21.6 33.4 C20.8 32.4 21.4 30.7 22.5 31.2 Z"
          [attr.fill]="'url(#' + cyanId + ')'"/>

        <!-- Three signature floating dots (top-right) -->
        <circle cx="50.2" cy="9.2" r="2.7" [ngClass]="variant === 'light' ? 'fill-white' : 'fill-[#0F2544] dark:fill-white'"/>
        <circle cx="46.2" cy="14.5" r="2.6" [ngClass]="variant === 'light' ? 'fill-white/90' : 'fill-[#0F2544] dark:fill-white/90'"/>
        <circle cx="53.5" cy="14.5" r="2.6" [attr.fill]="variant === 'light' ? '#22D3EE' : '#00A8D6'"/>
      </svg>
    </div>
  `
})
export class ShefaaLogoComponent {
  private static nextId = 0;
  private readonly uid = ++ShefaaLogoComponent.nextId;

  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() variant: 'color' | 'light' = 'color';
  @Input() shadow = true;

  get cyanId(): string {
    return `shefaa-cyan-${this.uid}`;
  }

  get pixelSize(): number {
    switch (this.size) {
      case 'xs': return 32;
      case 'sm': return 38;
      case 'md': return 42;
      case 'lg': return 52;
      case 'xl': return 68;
    }
  }

  get svgSize(): number {
    return Math.round(this.pixelSize * 0.78);
  }

  get containerClass(): string {
    const radius = this.size === 'xs' ? 'rounded-xl' : this.size === 'lg' || this.size === 'xl' ? 'rounded-2xl' : 'rounded-xl';
    if (this.variant === 'light') {
      return `${radius} bg-white/12 border border-white/22 backdrop-blur-sm ${this.shadow ? 'shadow-[0_4px_14px_rgba(0,0,0,0.18)]' : ''}`;
    }
    return `${radius} bg-[#F5F8FC] dark:bg-[#0F2544] border border-[#0F2544]/10 dark:border-[#00A8D6]/30 ${this.shadow ? 'shadow-[0_6px_16px_-6px_rgba(15,37,68,0.22)]' : ''}`;
  }
}
