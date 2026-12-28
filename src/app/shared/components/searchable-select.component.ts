import { Component, ElementRef, HostListener, Input, computed, forwardRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

export interface SearchableSelectOption {
  value: any;
  label: string;
  subtitle?: string;
}

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, TranslateModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true
    }
  ],
  template: `
    <div class="relative">
      <button type="button"
              [disabled]="disabled"
              (click)="toggle()"
              class="input flex items-center justify-between gap-2 text-start cursor-pointer"
              [ngClass]="open() ? 'ring-4 ring-primary-500/15 border-primary-500' : ''">
        <span class="truncate flex-1"
              [class.text-surface-400]="!selectedOption()"
              [class.dark:text-surface-500]="!selectedOption()">
          {{ selectedOption()?.label || placeholder || ('ADMIN.SELECT_OPTION' | translate) }}
        </span>
        <div class="flex items-center gap-1 shrink-0">
          <span *ngIf="clearable && value() !== null && value() !== '' && value() !== undefined && !disabled"
                role="button"
                tabindex="0"
                (click)="clear($event)"
                (keydown.enter)="clear($event)"
                class="w-6 h-6 rounded-full hover:bg-surface-200 dark:hover:bg-surface-700 flex items-center justify-center text-surface-400 hover:text-surface-600 transition-colors">
            <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
          </span>
          <mat-icon class="!text-[20px] !w-5 !h-5 text-surface-400 transition-transform duration-150"
                    [class.rotate-180]="open()">expand_more</mat-icon>
        </div>
      </button>

      <!-- Dropdown Panel -->
      <div *ngIf="open()"
           class="absolute z-50 mt-1.5 w-full rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 shadow-soft-xl overflow-hidden animate-scale-in">
        <div class="p-2 border-b border-surface-100 dark:border-surface-800">
          <div class="relative">
            <mat-icon class="absolute start-2.5 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
            <input type="search"
                   [ngModel]="query()"
                   (ngModelChange)="query.set($event)"
                   (click)="$event.stopPropagation()"
                   [placeholder]="searchPlaceholder || ('COMMON.SEARCH' | translate)"
                   class="w-full ps-8 pe-3 py-2 text-sm rounded-lg bg-surface-50 dark:bg-surface-800 border border-surface-200/80 dark:border-surface-700 text-surface-900 dark:text-surface-100 focus:outline-none focus:border-[#0D9488]"
                   autofocus>
          </div>
        </div>

        <div class="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
          <button *ngFor="let opt of filteredOptions()"
                  type="button"
                  (click)="select(opt)"
                  class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-start text-sm transition-colors"
                  [ngClass]="opt.value === value()
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300 font-semibold'
                    : 'text-surface-700 dark:text-surface-200 hover:bg-surface-50 dark:hover:bg-surface-800'">
            <div class="min-w-0 flex-1">
              <div class="truncate">{{ opt.label }}</div>
              <div *ngIf="opt.subtitle" class="text-xs text-surface-400 dark:text-surface-500 truncate mt-0.5">{{ opt.subtitle }}</div>
            </div>
            <mat-icon *ngIf="opt.value === value()" class="!text-[18px] !w-[18px] !h-[18px] text-primary-600 dark:text-primary-400 shrink-0">check</mat-icon>
          </button>

          <div *ngIf="filteredOptions().length === 0" class="py-6 text-center text-xs text-surface-400 dark:text-surface-500">
            {{ emptyText || ('COMMON.NO_DATA' | translate) }}
          </div>
        </div>
      </div>
    </div>
  `
})
export class SearchableSelectComponent implements ControlValueAccessor {
  private el = inject(ElementRef);

  private _options = signal<SearchableSelectOption[]>([]);
  @Input() set options(val: SearchableSelectOption[]) {
    this._options.set(val || []);
  }
  get options(): SearchableSelectOption[] {
    return this._options();
  }

  @Input() placeholder = '';
  @Input() searchPlaceholder = '';
  @Input() emptyText = '';
  @Input() clearable = true;

  value = signal<any>(null);
  open = signal(false);
  query = signal('');
  disabled = false;

  private onChange: (val: any) => void = () => {};
  private onTouched: () => void = () => {};

  selectedOption = computed(() => {
    const v = this.value();
    if (v === null || v === undefined || v === '') return null;
    return this._options().find(o => o.value === v) ?? null;
  });

  filteredOptions = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this._options();
    if (!q) return list;
    return list.filter(o =>
      o.label.toLowerCase().includes(q) ||
      (o.subtitle && o.subtitle.toLowerCase().includes(q))
    );
  });

  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent) {
    if (this.open() && !this.el.nativeElement.contains(event.target)) {
      this.open.set(false);
      this.onTouched();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.open()) {
      this.open.set(false);
    }
  }

  toggle() {
    if (this.disabled) return;
    this.open.update(v => !v);
    if (this.open()) {
      this.query.set('');
    }
  }

  select(opt: SearchableSelectOption) {
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.onTouched();
    this.open.set(false);
  }

  clear(event: Event) {
    event.stopPropagation();
    this.value.set(null);
    this.onChange(null);
    this.onTouched();
  }

  writeValue(val: any): void {
    this.value.set(val ?? null);
  }

  registerOnChange(fn: (val: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
