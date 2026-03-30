import { Injectable, signal, effect } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

interface ThemeConfig {
  mode: ThemeMode;
  primaryColor: string;
  accentColor: string;
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly DEFAULT_THEME: ThemeConfig = {
    mode: 'light',
    primaryColor: '#FF6B35',
    accentColor: '#FF0000'
  };

  private readonly _themeConfig = signal<ThemeConfig>(this.DEFAULT_THEME);
  readonly themeConfig = this._themeConfig.asReadonly();

  private readonly _isDarkMode = signal(false);
  readonly isDarkMode = this._isDarkMode.asReadonly();

  constructor() {
    this.setupThemePersistence();
    this.applyTheme();
  }

  toggleDarkMode(): void {
    const current = this._isDarkMode();
    this._isDarkMode.set(!current);

    const config = this._themeConfig();
    this._themeConfig.set({
      ...config,
      mode: !current ? 'dark' : 'light'
    });

    this.applyTheme();
  }

  setDarkMode(enabled: boolean): void {
    if (this._isDarkMode() !== enabled) {
      this.toggleDarkMode();
    }
  }

  setPrimaryColor(color: string): void {
    const config = this._themeConfig();
    this._themeConfig.set({ ...config, primaryColor: color });
    this.applyTheme();
  }

  setAccentColor(color: string): void {
    const config = this._themeConfig();
    this._themeConfig.set({ ...config, accentColor: color });
    this.applyTheme();
  }

  private applyTheme(): void {
    if (typeof document === 'undefined') return;

    const config = this._themeConfig();
    const root = document.documentElement;

    if (config.mode === 'dark') {
      root.classList.add('dark-mode');
      root.classList.remove('light-mode');
    } else {
      root.classList.add('light-mode');
      root.classList.remove('dark-mode');
    }

    root.style.setProperty('--primary-color', config.primaryColor);
    root.style.setProperty('--accent-color', config.accentColor);

    this.applyMaterialTheme(config);
  }

  /**
   * ✅ CLEAN + MINIMAL (ONLY REQUIRED FIXES)
   */
  private applyMaterialTheme(config: ThemeConfig): void {
    if (typeof document === 'undefined') return;

    const style = document.getElementById('dynamic-theme') || this.createStyleElement();

    const isDark = config.mode === 'dark';

    const bgColor = isDark ? '#0a0e27' : '#ffffff';
    const surfaceColor = isDark ? '#1a1f3a' : '#f8f9fa';
    const textColor = isDark ? '#e8eef7' : '#1a1a1a';
    const textSecondary = isDark ? '#9ca3af' : '#666666';
    const borderColor = isDark ? '#2d3748' : '#e0e0e0';

    style.textContent = `
      :root {
        --text-color: ${textColor};
        --text-secondary: ${textSecondary};
        --bg-color: ${bgColor};
        --surface-color: ${surfaceColor};
        --border-color: ${borderColor};
      }

      html, body {
        background-color: ${bgColor};
        color: ${textColor};
        font-family: 'Roboto', sans-serif;
      }

      /* ✅ FIX PLACEHOLDER ONLY (NO UI BREAK) */
      .mat-mdc-select-value-text {
        color: ${textColor} !important;
        opacity: 1 !important;
      }

      /* Snackbar safe fix */
      .mat-mdc-snack-bar-container {
        color: #ffffff !important;
      }

      /* Small text */
      small {
        color: ${textSecondary} !important;
      }
    `;
  }

  private createStyleElement(): HTMLStyleElement {
    const style = document.createElement('style');
    style.id = 'dynamic-theme';
    document.head.appendChild(style);
    return style;
  }

  private setupThemePersistence(): void {
    if (typeof localStorage === 'undefined') return;

    const saved = localStorage.getItem('catAppTheme');
    if (saved) {
      const config = JSON.parse(saved);
      this._themeConfig.set(config);
      this._isDarkMode.set(config.mode === 'dark');
    }

    effect(() => {
      localStorage.setItem('catAppTheme', JSON.stringify(this._themeConfig()));
    });
  }
}