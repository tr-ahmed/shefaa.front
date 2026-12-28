import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shefaa-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg
      [attr.width]="pixelSize"
      [attr.height]="pixelSize"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="block shrink-0 select-none"
      [ngClass]="shadow ? (variant === 'color' ? 'drop-shadow-[0_6px_14px_rgba(13,148,136,0.32)]' : 'drop-shadow-[0_4px_10px_rgba(10,77,104,0.22)]') : ''"
      aria-hidden="true">
      <defs>
        <linearGradient [attr.id]="bgId" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0A3F5C"/>
          <stop offset="52%" stop-color="#0C7686"/>
          <stop offset="100%" stop-color="#14B8A6"/>
        </linearGradient>
        <mask [attr.id]="maskId">
          <rect width="64" height="64" fill="white"/>
          <path
            d="M12 32.5H23.2L26.6 25.2L31 39.2L35.4 23.6L38.9 34.4L41.2 32.5H52"
            stroke="black"
            stroke-width="4.6"
            stroke-linecap="round"
            stroke-linejoin="round"/>
        </mask>
      </defs>

      <!-- Squircle container -->
      <rect
        x="4" y="4" width="56" height="56" rx="16"
        [attr.fill]="variant === 'color' ? 'url(#' + bgId + ')' : 'rgba(255,255,255,0.16)'"/>
      <rect
        x="4.75" y="4.75" width="54.5" height="54.5" rx="15.25"
        stroke="#FFFFFF"
        [attr.stroke-opacity]="variant === 'color' ? '0.18' : '0.32'"
        stroke-width="1.5"/>

      <!-- Bold modern medical cross with negative-space heartbeat cutout -->
      <g [attr.mask]="'url(#' + maskId + ')'">
        <rect x="26.5" y="15" width="11" height="34" rx="4.2" fill="#FFFFFF"/>
        <rect x="15" y="26.5" width="34" height="11" rx="4.2" fill="#FFFFFF"/>
      </g>

      <!-- Luminous heartbeat pulse accent -->
      <path
        d="M14.5 32.5H23.2L26.6 25.2L31 39.2L35.4 23.6L38.9 34.4L41.2 32.5H49.5"
        [attr.stroke]="variant === 'color' ? '#99F6E4' : '#5EEAD4'"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"/>

      <!-- Subtle 4-point smart-care star -->
      <path
        d="M47 13.5C47 15.8 48.2 17 50.5 17C48.2 17 47 18.2 47 20.5C47 18.2 45.8 17 43.5 17C45.8 17 47 15.8 47 13.5Z"
        [attr.fill]="variant === 'color' ? '#99F6E4' : '#99F6E4'"/>
    </svg>
  `
})
export class ShefaaLogoComponent {
  private static nextId = 0;
  private readonly uid = ++ShefaaLogoComponent.nextId;

  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() variant: 'color' | 'light' = 'color';
  @Input() shadow = true;

  get bgId(): string {
    return `shefaa-bg-${this.uid}`;
  }

  get maskId(): string {
    return `shefaa-cut-${this.uid}`;
  }

  get pixelSize(): number {
    switch (this.size) {
      case 'xs': return 32;
      case 'sm': return 36;
      case 'md': return 40;
      case 'lg': return 48;
      case 'xl': return 64;
    }
  }
}
